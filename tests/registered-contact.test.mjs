import test from "node:test";
import assert from "node:assert/strict";
import { interbookPoolContact, pdfReceptionContact, receptionContact } from "../scripts/registered-contact.mjs";

test("the public booking response must name the pool object at the registered address", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const cases = [
    ["ostbergsbadet", "Östbergsskolan / Bad", "Fritzhemsgatan 29", "063-14 35 15"],
    ["litsbadet", "Treälvsskolan Lit / Bad", "Skolvägen 8", "0642-448 51"],
  ];
  for (const [id, fullName, address, telephoneNumber] of cases) {
    const venue = venues.find(item => item.id === id);
    const details = { fullName, address, telephoneNumber };
    assert.deepEqual(interbookPoolContact(details, venue), { phone: telephoneNumber, source: venue.contactUrl });
    assert.equal(interbookPoolContact({ ...details, fullName: fullName.replace("/ Bad", "/ Sporthall") }, venue), undefined);
    assert.equal(interbookPoolContact({ ...details, address: "Annan gata 1" }, venue), undefined);
    assert.equal(interbookPoolContact({ ...details, telephoneNumber: null }, venue), undefined);
    assert.equal(interbookPoolContact({ ...details, telephoneNumber: "invalid" }, venue), undefined);
  }
});

test("reads the named facility's printed phone and preserves Swedish phone formats", () => {
  const source = "https://example.org/bath";
  const details = `<main><p>Kontakt till Badet vid skolan: 0722520740<br>Kontakt till Idrottshallen: 0723550181</p>
    <p>Mejl: pool@example.org</p></main>`;
  assert.deepEqual(receptionContact(details, "main", source, "Badet vid skolan"), {
    phone: "0722520740", email: "pool@example.org", source,
  });
  assert.equal(receptionContact('<p>Telefon.nr till Bälingebadet 018-35 53 29</p>', "p", source, "Bälingebadet").phone, "018-35 53 29");
  assert.equal(receptionContact('<p>Telefon<br>+46 42–182 600 (under öppettider)</p>', "p", source).phone, "+46 42-182 600");
});

test("reception recognizes the seasonal bath phone and ignores the swim-school number", () => {
  const source = "https://example.org/bath";
  const page = "<main><p><strong>T</strong><strong>elefonnr till badet under öppettiderna är 073-146 02 23</strong></p>"
    + "<p>Telefonnr för adm frågor kring simskolan ring 0736492596</p></main>";
  assert.equal(receptionContact(page, "main", source).phone, "073-146 02 23");
});

test("reception collects contact text within the selected facility block", () => {
  const page = '<main><p>Telefon: 0451-26 82 25</p><p>info@pool.se</p></main><footer><a href="tel:08123456">08123456</a></footer>';
  const contact = receptionContact(page, "main", "https://example.org/pool");
  assert.equal(contact.phone, "0451-26 82 25");
  assert.equal(contact.email, "info@pool.se");
  assert.equal(receptionContact(page, ".missing", "https://example.org/pool"), undefined);
  assert.equal(receptionContact("<main><p>info@pool.se</p><p>other@pool.se</p></main>", "main", "https://example.org/pool"), undefined);
  const reception = '<main><p class="pool">Har du andra frågor, kontakta vår reception: 0243-74551<br>E-post: pool@example.org</p>'
    + '<p>Telefon: 0243-22222</p></main>';
  assert.equal(receptionContact(reception, "p.pool", "https://example.org/pool").phone, "0243-74551");
  assert.equal(receptionContact(reception, "p.pool", "https://example.org/pool").email, "pool@example.org");
});

test("Skogås extracts the direct address for admission and opening-hours questions", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "skogas-simhall");
  const page = '<h2>Kontakta Skogåshallen</h2><div class="sa-paragraph__body">'
    + '<div>Telefon: 08-777 65 39 ; Knappval 6</div>'
    + '<div>E-post: <a href="/cdn-cgi/l/email-protection"><span class="__cf_email__" data-cfemail="214e4747484244614459404c514d440f4e5346">[email protected]</span></a>'
    + ' för frågor angående öppettider och entrépriser.</div>'
    + '<div><a href="mailto:school@example.org">Simskolor och administration</a></div></div>';
  assert.equal(receptionContact(page, venue.contactSelector, venue.contactUrl).email, "office@example.org");
  assert.equal(receptionContact(page.replace("öppettider och entrépriser", "simskolor"), venue.contactSelector, venue.contactUrl), undefined);
});

test("reads the operator's pool enquiry phone and the municipality's pool booking address", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const blackstad = venues.find(v => v.id === "blackstadpoolen");
  const enquiries = '<div class="template-text"><p>Vid frågor kontakta Kaj Simsson (070-111 11 11) eller Estrid Simsson (070-222 22 22)</p></div>'
    + '<footer><a href="tel:0703333333">Klubben</a></footer>';
  assert.equal(receptionContact(enquiries, blackstad.contactSelector, blackstad.contactUrl).phone, "070-111 11 11");

  const ekobadet = venues.find(v => v.id === "ekobadet-overtornea");
  const bookings = '<div class="fusion-panel"><span class="fusion-toggle-heading">Privat uthyrning</span>'
    + '<p><strong>Bokning:</strong> Skicka din bokningsförfrågan i god tid via mejl till booking@example.org eller prata direkt med badvakterna på Ekobadet.</p>'
    + '</div><p><strong>Bokning:</strong> <a href="mailto:other@example.org">Övriga anläggningar</a></p>';
  assert.equal(receptionContact(bookings, ekobadet.contactSelector, ekobadet.contactUrl).email, "booking@example.org");
  assert.equal(receptionContact(bookings.replace("booking@example.org", ""), ekobadet.contactSelector, ekobadet.contactUrl), undefined);
});

test("Junsele selects the club office's published pool enquiries number", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "junsele-utomhusbad");
  const page = '<span class="text_exposed_show"><span>Tele Badet: 0621-11111 (under säsong)</span>'
    + '<br><span>Övrig tid Kansliet: 0621-22222</span></span>';
  assert.equal(receptionContact(page, venue.contactSelector, venue.contactUrl).phone, "0621-22222");
});

test("reception reads a phone and email printed side by side", () => {
  const source = "https://example.org/bath";
  assert.deepEqual(receptionContact("<span>019-196900 | pool@example.org</span>", "span", source), {
    phone: "019-196900", email: "pool@example.org", source,
  });
});

test("reads Tidanbadet's operator email from its public contact block", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "tidanbadet");
  const protectedLink = code => '<a href="/cdn-cgi/l/email-protection">'
    + `<span class="__cf_email__" data-cfemail="${code}">[email protected]</span></a>`;
  const office = protectedLink("214e4747484244614459404c514d440f4e5346");
  const other = protectedLink("214e55494453614459404c514d440f4e5346");
  const page = link => `<div class="sa-paragraph__body"><p>Kontakt endast via mail :</p><p>${link}</p>`
    + `<p>Jobba hos oss ${other}</p></div><footer><a href="mailto:city@example.org">Switchboard</a></footer>`;
  const read = link => receptionContact(page(link), venue.contactSelector, venue.contactUrl);
  assert.equal(read(office).email, "office@example.org");
  assert.equal(read(protectedLink("212")), undefined);
  assert.equal(read(office + other), undefined);
});

test("Falsterbo reads the operator's general enquiries alongside its separate club roles", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "falsterbo-utomhuspool");
  const page = '<div class="sa-paragraph__body"><p>Maila gärna din fråga på '
    + '<a href="/cdn-cgi/l/email-protection"><span class="__cf_email__" data-cfemail="214e4747484244614459404c514d440f4e5346">[email protected]</span></a></p>'
    + '<p>Vårt telefonnummer 040 - 45 78 60</p><p><a href="tel:040123456">Tävlingsansvarig</a></p></div>';
  assert.deepEqual(receptionContact(page, venue.contactSelector, venue.contactUrl), {
    phone: "040 - 45 78 60", email: "office@example.org", source: venue.contactUrl,
  });
});

test("Laholm contacts select each pool's phone alongside equipment lending", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const heading = (id, number) => `<div class="sv-text-portlet-content"><h2 id="${id}">Pool</h2>
    <p class="ws-phone"><a href="tel:0737465120">Telefon Fritidsbanken 0737-465 120</a></p>
    <p><a href="mailto:lending@example.org">Equipment lending</a></p>
    <p class="ws-phone"><a href="tel:${number.replaceAll(" ", "")}">Telefon ${number}</a></p></div>`;
  const page = heading("h-FlammabadetiKnared", "0430-504 27") + heading("h-Veingebadet", "0430-184 91");
  for (const [id, phone] of [["flammabadet", "0430-504 27"], ["veingebadet", "0430-184 91"]]) {
    const venue = venues.find(v => v.id === id);
    const contact = receptionContact(page, venue.contactSelector, venue.contactUrl);
    assert.equal(contact.phone, phone);
    assert.equal(contact.email, undefined);
  }
});

test("Tärnabadet refreshes operator facts and retains only verified visitor contact during an outage", async () => {
  const { importRegistered } = await import("../scripts/registered.mjs");
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "tarnabadet");
  const stamp = "2026-12-03T08:00:00Z";
  const opening = "<h2>Sommaren 2026</h2><p>Öppet dagligen 15/6 - 15/8 kl 11.00-18.00</p><p>Entrén stänger kl 17.30.</p>";
  const visitor = opening + '<ws-text><p><a href="mailto:pool@example.org">Pool</a></p>'
    + '<p><a href="tel:0764254270">076-4254270</a></p></ws-text><p><a href="mailto:jobs@example.org">Jobs</a></p>'
    + "<ws-text><h3>Om Tärnabadet</h3><p>Tärnabadet har 3 bassänger. Kiosk, omklädningsrum, lekutrustning och ställplatser finns.</p></ws-text>";
  const cityUrl = "https://www.sala.se/contactother/15459/";
  const trySource = async (label, run) => {
    if (label === venue.name || label === venue.url || label === cityUrl) {
      try { return await run(); } catch { return undefined; }
    }
  };
  const refresh = async (page, prior) => (await importRegistered(async url => {
    if (url === venue.url && page) return page;
    throw new Error("offline");
  }, trySource, { facilities: prior ? [prior] : [] }, stamp, "2026-12-03"))[0];
  const fresh = await refresh(visitor);
  const section = fresh.sections[0];
  assert.deepEqual(section.contact, { phone: "076-4254270", email: "pool@example.org", facebook: undefined, source: venue.url });
  assert.deepEqual(section.sources.facts, { url: venue.url, checkedAt: stamp });
  assert.deepEqual(section.amenities.cafe, { available: true, source: section.sources.facts });
  const stale = { ...fresh, sections: [{ ...section, contact: { email: "city@example.org", source: cityUrl } }] };
  assert.equal((await refresh(opening, stale)).sections[0].contact, undefined);
  assert.equal((await refresh(undefined, stale)).sections[0].contact, undefined);
  assert.deepEqual((await refresh(undefined, fresh)).sections[0].contact, section.contact);
});

test("Lärkans refreshes its direct reception contact while hours are unavailable", async () => {
  const { importRegistered } = await import("../scripts/registered.mjs");
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "larkans-familjebad");
  const checkedAt = "2026-12-02T08:00:00Z";
  const hoursSource = { url: venue.url, checkedAt };
  const factsSource = { url: venue.factsUrl, checkedAt };
  const schedule = {
    id: venue.id,
    hours: [{ label: "Bad", kind: "swim", week: [[{ start: 660, end: 900 }]], source: hoursSource }],
    exceptions: [{ from: "2026-12-03", to: "2026-12-03", kind: "swim", label: "Bad", intervals: [] }],
    sources: { hours: hoursSource, facts: factsSource },
  };
  const prior = { id: venue.id, sections: [{ ...schedule, contact: { phone: "0224-74 70 00", source: venue.factsUrl } }] };
  const page = '<main><div id="activities"><div class="contact-info-section"><span>Telefon:</span> 0224-74 78 31</div>'
    + '<div class="contact-info-section"><span>Fax:</span> 0224-188 50</div>'
    + '<div class="contact-info-section"><span>E-post:</span> <a href="mailto:simhallen@sala.se">simhallen@sala.se</a></div></div>'
    + '<a href="tel:0224747000">Municipal switchboard</a></main>';
  const trySource = async (label, run) => {
    if ([venue.name, venue.factsUrl, venue.contactUrl].includes(label)) {
      try { return await run(); } catch { return undefined; }
    }
  };
  const refresh = async (html, previous) => (await importRegistered(async url => {
    if (url === venue.contactUrl && html) return html;
    throw new Error("offline");
  }, trySource, { facilities: [previous] }, "2026-12-03T08:00:00Z", "2026-12-03"))[0];
  const fresh = await refresh(page, prior);
  assert.deepEqual(fresh.sections[0], {
    ...schedule,
    contact: { phone: "0224-74 78 31", email: "simhallen@sala.se", facebook: undefined, source: venue.contactUrl },
  });
  assert.deepEqual((await refresh(undefined, fresh)).sections[0], fresh.sections[0]);
  assert.deepEqual((await refresh('<a href="tel:0224747000">Municipal switchboard</a>', fresh)).sections[0], schedule);
  assert.equal(prior.sections[0].contact.phone, "0224-74 70 00");
});

test("the named pool contacts exclude municipal, hire and shared cashier details", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const cases = [
    ["edsbyns-simhall",
      '<h3 id="h-Badmastare">Badmästare</h3><p>Tfn: 0271-572 06<br></p>'
      + '<h3>Vaktmästare</h3><p>Tfn: 0271-573 37 <a href="mailto:hire@example.org">Private hire</a></p>',
      "0271-572 06", undefined],
    ["bro-simhall",
      '<div id="svid12_2251e29419eb49aba656e0"><address><a href="tel:0858169099">08-581&nbsp;690&nbsp;99</a>'
      + '<a href="mailto:simhallen@upplands-bro.se">simhallen@upplands-bro.se</a></address></div>'
      + '<address><a href="mailto:kommun@upplands-bro.se">Kontaktcenter</a></address>',
      "08-581 690 99", "simhallen@upplands-bro.se"],
    ["flogstabadet",
      '<div id="KontaktInnehall"></div><div class="sv-text-portlet-content"><p>Flogstabadet'
      + '<a href="mailto:kommun@kramfors.se"><br></a>Telefon: <a href="tel:0612-80490">0612-804 90</a> kassan, '
      + '<a href="tel:0761097277">076 109 72 77</a> badet.<a href="tel:0612-15035"><br>flogstabadet@kramfors.se</a></p></div>',
      "076 109 72 77", "flogstabadet@kramfors.se"],
  ];
  for (const [id, page, phone, email] of cases) {
    const venue = venues.find(v => v.id === id);
    const contact = receptionContact(page, venue.contactSelector, venue.contactUrl);
    assert.equal(contact.phone, phone, id);
    assert.equal(contact.email, email, id);
  }
});

test("the school calendar sets swimming dates while the Storfors club directory supplies only the pool contact", async () => {
  const { importRegistered } = await import("../scripts/registered.mjs");
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "storfors-simbassang");
  const stamp = "2026-12-03T08:00:00Z";
  const opening = '<main><h2 id="h-Simbassang">Simbassäng</h2>'
    + '<p>På torsdagar erbjuder Filipstads simklubb motionssim klockan 19.00-20.00 under terminstid (ej under skollov).</p>'
    + '<p>Vattenmotion: 070-888 99 00</p></main>';
  const club = '<p>Lokal: Storfors bassäng vid Vargbroskolan.<br>Information: Anna Simsson 070-111 22 33.<br>'
    + '<a href="https://filipstadsk.com">Filipstads simklubb</a></p><p>Telefon: 070-999 88 77</p>';
  const school = '<p>Elevernas hösttermin 2026-08-20 – 2026-12-21</p><p>Höstlov v. 44</p><a href="mailto:school@example.org">School</a>';
  const previous = { facilities: [] };
  const fetchPool = fail => async url => {
    if (fail) throw new Error("offline");
    if (url === venue.url) return opening;
    if (url === venue.contactUrl) return club;
    if (url === venue.hoursCalendarUrl) return school;
    throw new Error("unavailable");
  };
  const trySource = async (label, run) => {
    if (label === venue.name || label.startsWith("https://")) {
      try { return await run(); } catch { return undefined; }
    }
  };
  const [fresh] = await importRegistered(fetchPool(false), trySource, previous, stamp, "2026-12-03");
  const section = fresh.sections[0];
  assert.equal(section.hours[0].validTo, "2026-12-21");
  assert.equal(section.contact.phone, "070-111 22 33");
  assert.equal(section.contact.source, venue.contactUrl);
  previous.facilities.push({ ...fresh, sections: [{ ...section, contact: { email: "school@example.org", source: venue.hoursCalendarUrl } }] });
  const [outage] = await importRegistered(fetchPool(true), trySource, previous, stamp, "2026-12-03");
  assert.deepEqual(outage.sections[0].hours, section.hours);
  assert.equal(outage.sections[0].contact, undefined);
});

test("pool visitor contacts exclude nearby coach, club office and alternative booking contacts", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const protectedEmail = '<span class="__cf_email__" data-cfemail="214e4747484244614459404c514d440f4e5346">[email protected]</span>';
  const address = email => '<p><strong>E-post:</strong></p><p>' + email + '</p>';
  const telephone = phone => '<p><strong>Telefonnummer:</strong></p><p>' + phone + '</p>';
  const fixtures = [
    ["ersbodabadet", '<div class="sa-paragraph__body"><h2>Kansli</h2>' + telephone("070-111 11 11")
      + '<h2>Ersbodabadet</h2>' + address(protectedEmail) + telephone("0721–91 18 18")
      + '<h2>Styrelse</h2>' + address('<a href="mailto:club@example.org">Kansli</a>') + '</div>',
    "0721-91 18 18", "office@example.org"],
    ["segevangsbadet", '<div class="sa-paragraph__body"><p>Segevångsbadet - Tel. 040-28 81 67 (under öppettiderna)</p>'
      + '<p>Simklubben Rans kansli - Tel. 040-28 81 60</p></div>', "040-28 81 67", undefined],
    ["parydsbadet", '<div class="template-text"><p>För&nbsp; bokning kontakta badet; telefon: 010 - 352 50 18</p>'
      + '<p>Eller badansvarig Anna Simsson 070-111 11 11</p></div>', "010 - 352 50 18", undefined],
  ];
  for (const [id, page, phone, email] of fixtures) {
    const venue = venues.find(v => v.id === id);
    const contact = receptionContact(page, venue.contactSelector, venue.contactUrl, venue.name);
    assert.equal(contact.phone, phone, id);
    assert.equal(contact.email, email, id);
  }
});

test("municipal pool contacts use the named reception and entrance", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const switchboard = `<p><strong>Kundtjänst:</strong> <a href="tel:0187270000">018-727 00 00</a></p>`;
  const fixtures = [
    {
      id: "uppsala-simarena", phone: "018-726 01 50", email: "reception.simarena@uppsala.se",
      html: `<div class="contact--info"><h4>Telefon (Kontaktcenter)</h4>${switchboard}</div>
        <div class="contact--info"><h4>Telefon (receptionen)</h4><p><a href="tel:018–726 01 50">018–726 01 50</a></p>
        <h4>E-post</h4><p><a href="mailto:reception.simarena@uppsala.se">Reception</a></p></div>`,
    },
    {
      id: "skultunabadet", phone: "021-39 38 41", email: "pool@example.org",
      facebook: "https://www.facebook.com/skultunabadet",
      html: `<div class="hi-column-11"><h3 class="contact-card-name">Skultuna kommundelsförvaltning</h3>${switchboard}</div>
        <p>Följ <a href="https://www.facebook.com/skultunabadet">Skultunabadet</a></p>
        <div class="hi-column-11"><h3 class="contact-card-name">Skultunabadet</h3>
        <p><strong>Telefonnummer entrén: 021-39 38 41</strong></p><a href="mailto:pool@example.org">E-post</a></div>`,
    },
    {
      id: "orjanshallen", phone: "0910-737991", facebook: "https://www.facebook.com/profile.php?id=100057252618173",
      html: `<p>Följ Örjanshallen på <a href="https://www.facebook.com/profile.php?id=100057252618173">Facebook</a></p>
        <p><strong>Kundtjänst:</strong> <a href="tel:0910-735000">0910-735000</a></p>
        <p><strong>Direkt: </strong><a href="tel:01910-737991">0910-737991</a></p>`,
    },
    {
      id: "eddahallen", facebook: "https://www.facebook.com/eddahallen",
      html: `<p>Följ Eddahallen på <a href="https://www.facebook.com/eddahallen">Facebook</a></p>
        <p>Är du intresserad av att boka bassänger eller sporthall, kontakta oss för mer information på telefon 0910-73 50 00.</p>`,
    },
  ];
  for (const { id, html, phone, email, facebook } of fixtures) {
    const venue = venues.find(item => item.id === id);
    const contact = receptionContact(`<main>${html}</main><footer>${switchboard}</footer>`,
      venue.contactSelector, venue.contactUrl, venue.name);
    assert.deepEqual(contact, { phone, email, facebook, source: venue.contactUrl }, id);
  }
});

test("regional pool contacts exclude club courses, switchboards and hall rental desks", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const fixtures = [
    {
      id: "bollnas-simhall", phone: "0278 - 250 79", email: "sporthall.bollnas@bollnas.se",
      page: `<main><p>Simskola <a href="mailto:info@bollnassim.com">Bollnäs Simsällskap</a></p>
        <div id="contact-card"><ul><li><p class="name">Bollnäs simhall</p>
        <a href="mailto:sporthall.bollnas@bollnas.se">sporthall.bollnas@bollnas.se</a>
        <a href="tel:0278-25079">0278 - 250 79</a></li></ul></div></main>`,
    },
    {
      id: "hoforshallens-simhall", phone: "070-414 13 11",
      page: `<main><div class="phone-list"><ul><li>Hoforshallen Vaktmästare</li>
        <li><a href="tel:+46704141311">070-414 13 11</a></li><li>Lokalbokningen</li>
        <li><a href="tel:0290-771561">0290-77 15 61</a></li></ul></div>
        <p><a href="mailto:hofors.kommun@hofors.se">Kommun</a></p></main>`,
    },
    {
      id: "ljusne-inomhusbad", email: "ljusnesimhall@outlook.com",
      page: `<div><h1>Simskolan</h1><div class="template-text"><p><a href="mailto:school@example.org">Simskolan</a></p></div></div>
        <div><h1>Ljusne inomhusbad</h1><div class="template-text">
        <p>Förfrågan och tidsbokning sker via Rbok. Får ni problem med bokningen skicka ett mail till ljusnesimhall@outlook.com.&nbsp;</p>
        </div></div>`,
    },
  ];
  for (const { id, page, phone, email } of fixtures) {
    const venue = venues.find(item => item.id === id);
    const result = receptionContact(page, venue.contactSelector, venue.contactUrl, venue.name);
    assert.equal(result.phone, phone, id);
    assert.equal(result.email, email, id);
    assert.equal(result.facebook, undefined, id);
    assert.equal(result.source, venue.contactUrl, id);
  }
});

test("arena contacts exclude adjacent departments and other pool sites", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const fixtures = [
    ["arena-skovde", '<div class="contact-inner"><h2>Personal</h2><a href="mailto:staff@example.org">Staff</a></div><div class="contact-inner"><h2><span>Receptionen</span></h2><p>Telefon: 0500-123456</p><p><a href="mailto:pool@example.org">Pool</a></p></div>', "0500-123456", "pool@example.org"],
    ["arena-alvhogsborg", '<p>Reception Innovatum: <a href="tel:0520000000">0520-00 00 00</a></p><p>Badet: <a href="tel:0520111111">0520-11 11 11</a></p>', "0520-11 11 11", undefined],
    ["brunflobadet", '<div id="svid12_1c9eb4ca16b237f846c224f6"><h3>Telefon</h3><p>063-22 22 22</p></div><footer><a href="tel:063111111">063-11 11 11</a></footer>', "063-22 22 22", undefined],
  ];
  for (const [id, page, phone, email] of fixtures) {
    for (const venue of venues.filter(v => v.id === id || v.facilityId === id)) {
      const contact = receptionContact(page, venue.contactSelector, venue.contactUrl);
      assert.equal(contact.phone, phone);
      assert.equal(contact.email, email);
    }
  }
});

test("Alsen refreshes the named private booking contact and keeps historical readings separate", async () => {
  const { parseRegistered } = await import("../scripts/registered.mjs");
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(v => v.id === "alsens-badhus");
  const page = '<main><h2>Privata bokningar</h2><p>Privata bokningar för badhusen i Alsen, Krokom och Änge sker via Fritidsavdelningen.'
    + '<br>Kontakta bokningsansvarig på Fritidsavdelningen på 0640 123 45 eller skicka epost till:</p><p>badhus@example.se</p>'
    + '<h2>Övriga frågor</h2><p>Telefon: 0640 555 55 E-post: kommun@example.se</p></main>';
  const parse = html => parseRegistered(venue, html, html, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  const section = parse(page);
  assert.equal(section.contact.phone, "0640 123 45");
  assert.equal(section.contact.email, "badhus@example.se");
  assert.equal(section.pools[0].name, "Simbassängen");
  assert.equal(section.pools[0].temperature, undefined);
  assert.equal(section.amenities.accessible?.available ?? null, null);
  assert.equal(parse(page.replace("0640 123 45", "").replace("badhus@example.se", "")).contact, undefined);
});

test("Trampoolin Stockholm uses the shared swim school contact instead of private hire", async () => {
  const { importRegistered } = await import("../scripts/registered.mjs");
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const selected = venues.filter(venue => venue.municipalityCode === "0180" && venue.operator === "Trampoolin");
  const source = "https://trampoolin.com/kontakt/";
  const operator = '<main><ul class="fusion-checklist"><li><a href="tel:0046850621242">08-506 212 42</a></li>'
    + '<li><a href="mailto:info@trampoolin.com">Kundservice</a></li></ul></main>'
    + '<footer><a href="mailto:other@example.org">Other service</a></footer>';
  const pages = new Map(selected.flatMap(venue => [
    [venue.url, `<main><p>${venue.requiredText}</p><a href="mailto:hire@example.org">Hyr bassängen</a></main>`],
    [venue.hoursUrl ?? venue.url, `<main><p>${venue.requiredText}</p></main>`],
  ]));
  const enabled = new Set([source, ...selected.map(venue => venue.name)]);
  const trySource = async (label, run) => {
    if (!enabled.has(label)) return;
    try { return await run(); } catch { return undefined; }
  };
  const refresh = (contactPage, previous = []) => importRegistered(async url => {
    if (url === source && contactPage === undefined) throw new Error("offline");
    return url === source ? contactPage : pages.get(url) ?? "";
  }, trySource, { facilities: previous }, "2026-12-03T08:00:00Z", "2026-12-03");
  const fresh = await refresh(operator);
  assert.deepEqual(fresh.map(facility => facility.id).sort(), ["trampoolin-kungsholmstorg", "trampoolin-rosenlundsbadet"]);
  for (const facility of fresh) {
    assert.deepEqual(facility.sections[0].contact, {
      phone: "08-506 212 42", email: "info@trampoolin.com", facebook: undefined, source,
    });
  }
  const stale = fresh.map(facility => ({ ...facility, sections: [{
    ...facility.sections[0], contact: { email: "hire@example.org", source: facility.sections[0].website },
  }] }));
  assert.ok((await refresh(undefined, stale)).every(facility => !facility.sections[0].contact));
  assert.ok((await refresh(undefined, fresh)).every(facility => facility.sections[0].contact.source === source));
});

test("a reviewed PDF extracts only the named pool contact", async () => {
  const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
  const venue = venues.find(venue => venue.id === "vilhelmina-simhall");
  const gym = "Level Fitness FaR-erbjudande Beskrivning Gym. Kontaktuppgifter 076-1287795 Plats Videvägen 65, Vilhelmina";
  const namedPool = "Vilhelmina - Simhall FaR-erbjudande Beskrivning Bad och simträning. Läs mer "
    + "www.vilhelmina.se/uppleva-och-gora/simhallen Kontaktuppgifter ";
  const pool = namedPool + "0940-14143 Plats Tingsgatan 8, Vilhelmina";
  const read = text => pdfReceptionContact(text, venue.contactPdf.pattern, venue.contactUrl);
  assert.deepEqual(read(gym + "\n" + pool + "\n" + gym), { phone: "0940-14143", source: venue.contactUrl });
  assert.equal(read(pool.replace("Tingsgatan 8", "Videvägen 65") + "\n" + gym), undefined);
  assert.equal(read(pool.replace("0940-14143", "") + "\n" + gym), undefined);
});
