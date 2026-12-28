"""Small publisher fixtures with no model downloads or network access."""

import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "translate-source.py"
engine = runpy.run_path(SCRIPT)


def accepts(original, copy, names=()):
    return engine["validates"]({"text": original, "names": names}, copy)


class TranslatorTests(unittest.TestCase):
    def test_dictionary_rejects_empty_renderings(self):
        self.assertFalse(accepts("Bastu", "   "))
        self.assertFalse(accepts("Bastu", "\u00a0"))
        self.assertTrue(accepts("Bastu", "Sauna"))

    def test_no_model_annotations_or_missing_characters(self):
        for value in ("Boka DaypaCity name (optional, probably does not need a translation)",
                      "africa. kgm", "ZumbaCity in British Columbia Canada", "Vara badhusName",
                      "TengiliðirComment", "Tabatastar name", "水 ⁇", "Pool �"):
            with self.subTest(value=value):
                self.assertFalse(accepts("Boka badentré", value))
        self.assertTrue(accepts("Selma City Spa", "Selma City Spa"))
        self.assertTrue(accepts("Vattenland", "Lost City in Örebro"))

    def test_placeholders_cannot_reach_visitors(self):
        self.assertFalse(accepts("Boka bad", "Book ZXQPLACEAZXQ"))
        self.assertFalse(accepts("Boka bad", "Book zxqplaceazxq"))

    def test_split_placeholder_suffix_is_not_a_venue_name(self):
        for suffix in ("ZXQ", "zxq", "ZxQ,"):
            self.assertFalse(accepts("Brålandabadets utomhusbassäng", "Brålandabadet útilaug " + suffix))
        self.assertTrue(accepts("Brålandabadets utomhusbassäng", "Brålandabadet útilaug"))

    def test_does_not_invent_hours_by_reusing_numbers(self):
        self.assertFalse(accepts("10 och 15 meter", "10:15 metres"))
        self.assertFalse(accepts("23.00–24.00", "23:00–24 00"))
        self.assertTrue(accepts("23.00–24.00", "23:00–24:00"))

    def test_booking_address_stays_intact(self):
        self.assertFalse(accepts("Boka via bad@example.org", "Book via spa@example.org"))
        self.assertFalse(accepts("bad@example.org", "bad@example.org.au"))
        self.assertTrue(accepts("Skriv till bad+sim@example.org.", "Contact bad+sim@example.org!"))

    def test_booking_numbers_keep_the_area_code(self):
        self.assertFalse(accepts("Bad, 0644-102 06", "Pool, 644-102 06"))
        self.assertFalse(accepts("Ring 0670- 164 06", "Call 0670-164 6"))
        self.assertTrue(accepts("Ring 0670- 164 06", "Call 0670-164 06"))
        self.assertTrue(accepts("Öppet 08-17", "Open 8–17"))

    def test_precise_lengths_keep_digits_in_each_position(self):
        self.assertFalse(accepts("17,5-metersbassängen", "17.05 m pool"))
        self.assertFalse(accepts("17,5 meter", "5.17 metres"))
        self.assertTrue(accepts("17,5-metersbassängen", "17.5 m pool"))
        self.assertTrue(accepts("12,50 meter", "12.50 m"))
        self.assertTrue(accepts("Längd 17,5 m kl. 09.30", "At 9:30, length 17.5 metres"))

    def test_opening_and_closing_times_cannot_trade_places(self):
        self.assertFalse(accepts("08:00–09:00", "09:00–08:00"))
        self.assertFalse(accepts("09.00–10.00 och 14.00–16.00", "09:00–14:00 and 10:00–16:00"))
        self.assertTrue(accepts("Kl. 08.00–09.00", "8:00 to 9:00"))
        self.assertTrue(accepts("Kl. 08.00–09.00", "８：００〜９：００"))

    def test_links_cannot_be_extended_or_introduced_by_translation(self):
        self.assertFalse(accepts("Boka på https://example.org/bad", "Book via https://example.org/bad-old"))
        self.assertFalse(accepts("Boka bad", "Book at https://example.org"))
        self.assertTrue(accepts("Boka på https://example.org/sim?bad=1.", "Book via https://example.org/sim?bad=1"))

    def test_contact_facts_survive_the_model_boundary(self):
        text = "Boka 0644-102 06, bad@example.org och https://example.org/bad"
        protected, values = engine["protect_facts"]({"names": ["bad"]}, text)
        self.assertNotIn("@", protected)
        self.assertNotIn("0644", protected)
        self.assertNotIn("https:", protected)
        self.assertEqual(engine["restore_facts"](protected, values), text)

    def test_typographic_phone_spacing_is_protected_verbatim(self):
        for space in (" ", "\u00a0", "\u202f"):
            original = f"Ring 08-123{space}45{space}67"
            protected, values = engine["protect_facts"]({"names": []}, original)
            self.assertNotIn("08", protected)
            self.assertEqual(engine["restore_facts"](protected, values), original)

    def test_protected_facts_have_unique_case_insensitive_tokens_after_z(self):
        source = " ".join(["Arena"] * 34)
        protected, values = engine["protect_facts"]({"names": ["Arena"]}, source)
        self.assertEqual(engine["restore_facts"](protected.lower(), values), source)
        self.assertTrue(all(token.isalpha() for token in values))

    def test_number_conversion_is_bounded_for_unusually_long_text(self):
        huge = "8" * 5500
        self.assertTrue(accepts(huge, huge))
        self.assertTrue(accepts("kl. 09.00", "at 9:00"))
        self.assertFalse(accepts("25 m", "50 m"))

    def test_reviews_supersede_saved_machine_output_and_prior_rejections(self):
        row = {"photos": [{"caption": "Svikt i Osby simhall"}, {"caption": "Boka dagspa"},
                          {"caption": "Nytt namn"}, {"caption": "Zumba"}],
               "hours": [], "notices": [], "holidays": [], "pools": [], "schedules": [],
               "booking": [], "exceptions": [], "name": "Main"}
        data = {"facilities": [{"name": "Pool", "sections": [row]}]}
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {
            "SWIM_DATA_DIR": folder, "SWIM_TRANSLATIONS_REUSE_ONLY": "1", "SWIM_PREVIOUS_TRANSLATIONS": ""
        }):
            root = Path(folder)
            (root / "catalog.v1.json").write_text(json.dumps(data))
            out = root / "source-text"
            out.mkdir()
            for locale in ("en", "de", "da"):
                (out / f"{locale}.v1.json").write_text(json.dumps({
                    "engine": engine["ENGINE"], "version": 1, "locale": locale,
                    "texts": {"Svikt i Osby simhall": "Failure in Osby simhall", "Zumba": "Zombie"},
                    "rejected": ["Svikt i Osby simhall", "Nytt namn"]
                }))
            runpy.run_path(SCRIPT)["main"]()
            for locale, translation in [("en", "Springboard at Osby simhall"), ("de", "Sprungbrett in der Osby simhall")]:
                result = json.loads((out / f"{locale}.v1.json").read_text())
                self.assertEqual(result["texts"]["Svikt i Osby simhall"], translation)
                self.assertEqual(result["rejected"], ["Nytt namn"])
                self.assertEqual(result["texts"]["Zumba"], "Zumba")


if __name__ == "__main__":
    unittest.main()
