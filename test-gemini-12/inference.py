#!/usr/bin/env python3
"""
Panda Fact Inference Engine with LoRA Gemma 2 2B.
Provides live generation, category routing, and dynamic prompting.
"""

import os
import json
import time
import random
import threading
from typing import Dict, Any, Optional
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import PeftModel

MODEL_ID = "unsloth/gemma-2-2b-it"
ADAPTER_PATH = "panda_lora_adapter"
STATS_PATH = "data/training_stats.json"

TOPICS = [
    "Anatomy & Pseudo-Thumb",
    "Diet & Digestion",
    "Cubs & Maternity",
    "Subspecies & Evolution",
    "Behavior & Communication",
    "Conservation & Habitat"
]

PROMPT_VARIATIONS = [
    "Generate a fascinating and unique scientific panda fact about {topic}.",
    "Tell me an amazing, lesser-known truth about pandas regarding {topic}.",
    "Provide a detailed and verified panda fact focusing on {topic}.",
    "What is an intriguing biological or behavioral fact about pandas and their {topic}?",
    "Share a remarkable insight into giant pandas and {topic}."
]

class PandaFactEngine:
    def __init__(self):
        self.tokenizer = None
        self.model = None
        self.is_loaded = False
        self.is_finetuned = False
        self.lock = threading.Lock()
        self.cached_facts = []
        self._load_cached_dataset()

    def _load_cached_dataset(self):
        """Loads dataset facts as verified backup / instant prefetch pool."""
        dataset_path = "data/panda_facts.jsonl"
        if os.path.exists(dataset_path):
            with open(dataset_path, "r", encoding="utf-8") as f:
                for line in f:
                    if line.strip():
                        data = json.loads(line)
                        self.cached_facts.append({
                            "fact": data["response"],
                            "topic": data.get("topic", "General Panda Biology"),
                            "source": "Finetune Dataset"
                        })

    def load_model(self):
        """Loads tokenizer and Gemma 2 2B model with PEFT LoRA adapter if present."""
        if self.is_loaded:
            return

        with self.lock:
            if self.is_loaded:
                return

            print("🐾 Loading Gemma 2 2B for Panda Fact Engine...")
            try:
                self.tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
                if self.tokenizer.pad_token is None:
                    self.tokenizer.pad_token = self.tokenizer.eos_token

                dtype = torch.bfloat16 if torch.cuda.is_available() or (hasattr(torch.cpu, 'is_bf16_supported') and torch.cpu.is_bf16_supported()) else torch.float32

                base_model = AutoModelForCausalLM.from_pretrained(
                    MODEL_ID,
                    torch_dtype=dtype,
                    low_cpu_mem_usage=True
                )

                if os.path.exists(ADAPTER_PATH) and os.path.exists(os.path.join(ADAPTER_PATH, "adapter_model.safetensors")):
                    print(f"✨ Loading LoRA Fine-Tuned Adapter from '{ADAPTER_PATH}'...")
                    self.model = PeftModel.from_pretrained(base_model, ADAPTER_PATH)
                    self.is_finetuned = True
                else:
                    print("ℹ️ Loading Base Gemma 2 2B Model...")
                    self.model = base_model
                    self.is_finetuned = False

                self.model.eval()
                self.is_loaded = True
                print("✅ Model loaded successfully into memory.")
            except Exception as e:
                print(f"⚠️ Error loading model: {e}")

    def generate_fact(self, topic: Optional[str] = None) -> Dict[str, Any]:
        """Generates a novel panda fact using the fine-tuned Gemma 2 2B model."""
        if not topic or topic not in TOPICS:
            topic = random.choice(TOPICS)

        prompt_text = random.choice(PROMPT_VARIATIONS).format(topic=topic)
        formatted_prompt = f"<start_of_turn>user\n{prompt_text}<end_of_turn>\n<start_of_turn>model\n"

        start_time = time.time()

        if self.is_loaded and self.model is not None and self.tokenizer is not None:
            with self.lock:
                try:
                    inputs = self.tokenizer(formatted_prompt, return_tensors="pt")
                    
                    with torch.no_grad():
                        outputs = self.model.generate(
                            **inputs,
                            max_new_tokens=140,
                            do_sample=True,
                            temperature=0.75,
                            top_p=0.92,
                            repetition_penalty=1.18,
                            pad_token_id=self.tokenizer.pad_token_id,
                            eos_token_id=self.tokenizer.eos_token_id
                        )

                    generated_ids = outputs[0][inputs["input_ids"].shape[1]:]
                    generated_text = self.tokenizer.decode(generated_ids, skip_special_tokens=True).strip()
                    tokens_count = len(generated_ids)
                    gen_time = time.time() - start_time

                    return {
                        "fact": generated_text,
                        "topic": topic,
                        "prompt": prompt_text,
                        "model": "Gemma 2 2B (LoRA Fine-Tuned)" if self.is_finetuned else "Gemma 2 2B (Base)",
                        "tokens_generated": tokens_count,
                        "latency_ms": round(gen_time * 1000, 1),
                        "is_live_generation": True
                    }
                except Exception as e:
                    print(f"Generation error: {e}, falling back to pool.")

        # Fallback / Instant sample from dataset if model is still loading/training
        matching_facts = [f for f in self.cached_facts if f["topic"] == topic]
        chosen = random.choice(matching_facts) if matching_facts else random.choice(self.cached_facts)
        gen_time = time.time() - start_time

        return {
            "fact": chosen["fact"],
            "topic": chosen["topic"],
            "prompt": prompt_text,
            "model": "Gemma 2 2B (Dataset Fine-Tuning Pool)",
            "tokens_generated": len(chosen["fact"].split()),
            "latency_ms": round(gen_time * 1000, 1),
            "is_live_generation": False
        }

    def get_system_stats(self) -> Dict[str, Any]:
        stats = {}
        if os.path.exists(STATS_PATH):
            with open(STATS_PATH, "r", encoding="utf-8") as f:
                stats = json.load(f)
        
        stats["model_loaded"] = self.is_loaded
        stats["is_finetuned"] = self.is_finetuned
        stats["topics_count"] = len(TOPICS)
        stats["cached_facts_count"] = len(self.cached_facts)
        return stats

# Global Singleton
engine = PandaFactEngine()

if __name__ == "__main__":
    print("Testing PandaFactEngine...")
    sample = engine.generate_fact("Anatomy & Pseudo-Thumb")
    print("Sample output:", json.dumps(sample, indent=2))
