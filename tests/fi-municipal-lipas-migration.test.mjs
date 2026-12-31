import test from "node:test";
import assert from "node:assert/strict";
import { municipalAdditions } from "../scripts/fi-municipal-additions.mjs";

const examples=[
 ["fi-mynamaen-uimahalli","Mynämäen uimahalli","Mynämäki","503",505823,"Virastotie 1, 23100 Mynämäki",[60.679607797316,21.9872865635868]],
 ["fi-laitilan-uimahalli","Laitilan uimahalli","Laitila","400",505878,"Urheilutie 11, 23800 LAITILA",[60.8798905332308,21.7052263992014]],
 ["fi-loimaan-virkistysuimala-vesihovi","Loimaan virkistysuimala Vesihovi","Loimaa","430",505897,"Kuusitie 1, 32210 Loimaa",[60.8727103760739,22.983626086122],"https://www.vesihovi.fi/"],
];
for(const [id,name,operator,municipalityCode,lipas,address,location,oldUrl] of examples) {
  test(id+" starts its verified municipal hours route from the exact blank prior source",()=>{
    const route=municipalAdditions.find(x=>x.id===id);
    const facts="https://api.lipas.fi/v1/sports-places/"+lipas,old=oldUrl??facts;
    const s={id,name,environment:"indoor",address,location,website:old,sources:{facts:{url:facts},hours:{url:old,checkedAt:""}},
      hours:[],exceptions:[],holidays:[]};
    const f={id,name,operator,municipalityCode,sections:[s]};
    assert.equal(route.matches(f,s),true);
    assert.equal(route.ownsPrevious(s,{exceptions:[]},new Date("2026-12-31T04:50:00Z")),true);
    for(const modified of [
      {...s,location:[0,0]}, {...s,name:"Different"}, {...s,website:"https://example.test/"},
      {...s,sources:{...s.sources,hours:{url:old,checkedAt:"2026-12-30T00:00:00Z"}}},
      {...s,hours:[{kind:"swim"}]}, {...s,exceptions:[{from:"2027-01-02",to:"2027-01-03",intervals:[]}]},
      {...s,closure:{from:"2026-12-31"}}, {...s,reservationOnly:true}, {...s,sources:{...s.sources,specialHours:{url:old}}},
    ])assert.equal(route.matches({...f,sections:[modified]},modified),false);
    assert.equal(route.matches({...f,operator:"Other"},s),false);
    assert.equal(route.matches({...f,id:"different"},s),false);
    const current={...s,sources:{...s.sources,hours:{url:route.url,checkedAt:"2026-12-31T04:50:00Z"}}};
    assert.equal(route.matches({...f,sections:[current]},current),true);
  });
}
