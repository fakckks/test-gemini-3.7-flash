#!/usr/bin/env python3
"""
System verification test for Panda Fact Engine.
Validates dataset, inference pipeline, and API endpoints.
"""

import os
import json
import urllib.request
import unittest

class TestPandaFactEngine(unittest.TestCase):
    def test_01_dataset_exists_and_valid(self):
        dataset_path = "data/panda_facts.jsonl"
        self.assertTrue(os.path.exists(dataset_path), "Dataset file data/panda_facts.jsonl must exist")
        
        with open(dataset_path, "r", encoding="utf-8") as f:
            lines = [json.loads(line) for line in f if line.strip()]
        
        self.assertGreaterEqual(len(lines), 150, "Dataset should have at least 150 facts")
        for item in lines:
            self.assertIn("instruction", item)
            self.assertIn("response", item)
            self.assertIn("topic", item)
            self.assertIn("text", item)
            self.assertTrue(item["text"].startswith("<start_of_turn>user\n"))
            self.assertIn("<end_of_turn>\n<start_of_turn>model\n", item["text"])
        print(f"✅ Dataset validated: {len(lines)} items with correct Gemma chat schema.")

    def test_02_server_api_fact(self):
        url = "http://127.0.0.1:8000/api/fact"
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as resp:
            self.assertEqual(resp.status, 200)
            data = json.loads(resp.read().decode("utf-8"))
            self.assertIn("fact", data)
            self.assertIn("topic", data)
            self.assertIn("prompt", data)
            self.assertGreater(len(data["fact"]), 20)
            print(f"✅ /api/fact returned valid fact: [{data['topic']}] {data['fact'][:60]}...")

    def test_03_server_categories(self):
        url = "http://127.0.0.1:8000/api/categories"
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as resp:
            self.assertEqual(resp.status, 200)
            data = json.loads(resp.read().decode("utf-8"))
            self.assertIn("categories", data)
            self.assertGreaterEqual(len(data["categories"]), 5)
            print(f"✅ /api/categories returned {len(data['categories'])} topics.")

    def test_04_server_static_web_ui(self):
        url = "http://127.0.0.1:8000/"
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as resp:
            self.assertEqual(resp.status, 200)
            html = resp.read().decode("utf-8")
            self.assertIn("Panda Fact Engine", html)
            self.assertIn("factCard", html)
            print("✅ Web UI HTML loaded and contains core DOM elements.")

if __name__ == "__main__":
    unittest.main()
