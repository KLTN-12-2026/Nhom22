import unittest

import study_export as tool


class StudyExportTest(unittest.TestCase):

    def test_export_rows_carry_no_user_id(self):
        rows = tool.anonymise([{"user_id": "7", "so_luot_on": "3"}], "x" * 16)

        self.assertEqual(["ma", "so_luot_on"], list(rows[0]))
        self.assertRegex(rows[0]["ma"], r"^P[0-9A-F]{10}$")
        self.assertNotEqual(rows[0]["ma"], tool.participant_code("y" * 16, "7"))

    def test_emails_are_quoted(self):
        self.assertIn("'o''brien@test.local'", tool.export_statement(["o'brien@test.local"], "2026-12-01", "2026-12-08"))

    def test_forms_do_not_share_words(self):
        first, second = tool.make_forms([{"tu": str(i)} for i in range(10)], 4, 1)

        self.assertEqual(8, len({row["tu"] for row in first + second}))

    def test_compare_reports_paired_gain(self):
        result = tool.compare([{"truoc": "10", "sau": "14"}, {"truoc": "12", "sau": "18"}, {"truoc": "9", "sau": ""}])

        self.assertEqual((2, 5.0), (result["n"], result["mean_gain"]))


if __name__ == "__main__":
    unittest.main()
