#!/usr/bin/env python3
"""
LoRA Fine-tuning Script for Gemma 2 2B on Panda Facts Dataset.
Uses Hugging Face Transformers & PEFT.
"""

import json
import os
import time
import torch
from datasets import load_dataset
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    TrainingArguments,
    Trainer,
    DataCollatorForSeq2Seq
)
from peft import LoraConfig, get_peft_model, TaskType

MODEL_ID = "unsloth/gemma-2-2b-it"
DATA_PATH = "data/panda_facts.jsonl"
OUTPUT_DIR = "panda_lora_adapter"
STATS_PATH = "data/training_stats.json"

def main():
    print(f"🐼 Starting Gemma 2 2B LoRA Fine-Tuning Pipeline...")
    start_time = time.time()
    
    # 1. Load Tokenizer
    print("Loading tokenizer...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"

    # 2. Prepare Dataset
    print(f"Loading dataset from {DATA_PATH}...")
    raw_dataset = load_dataset("json", data_files=DATA_PATH, split="train")
    print(f"Loaded {len(raw_dataset)} examples.")

    def tokenize_function(examples):
        tokens = tokenizer(
            examples["text"],
            truncation=True,
            max_length=256,
            padding=False
        )
        tokens["labels"] = [list(ids) for ids in tokens["input_ids"]]
        return tokens

    tokenized_dataset = raw_dataset.map(
        tokenize_function,
        batched=True,
        remove_columns=raw_dataset.column_names
    )

    # 3. Load Base Model
    print(f"Loading base model {MODEL_ID}...")
    dtype = torch.bfloat16 if torch.cuda.is_available() or (hasattr(torch.cpu, 'is_bf16_supported') and torch.cpu.is_bf16_supported()) else torch.float32
    
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        torch_dtype=dtype,
        low_cpu_mem_usage=True
    )

    # 4. Configure LoRA
    print("Configuring LoRA Adapter...")
    peft_config = LoraConfig(
        task_type=TaskType.CAUSAL_LM,
        r=8,
        lora_alpha=16,
        lora_dropout=0.05,
        target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
        bias="none"
    )
    model = get_peft_model(model, peft_config)
    model.print_trainable_parameters()

    # 5. Training Arguments
    num_train_epochs = 3
    training_args = TrainingArguments(
        output_dir="./tmp_checkpoints",
        per_device_train_batch_size=2,
        gradient_accumulation_steps=4,
        learning_rate=2e-4,
        logging_steps=5,
        num_train_epochs=num_train_epochs,
        warmup_ratio=0.1,
        weight_decay=0.01,
        save_strategy="no",
        report_to="none",
        use_cpu=True
    )

    data_collator = DataCollatorForSeq2Seq(
        tokenizer=tokenizer,
        model=model,
        padding=True,
        pad_to_multiple_of=8
    )

    # 6. Train
    print("Beginning LoRA fine-tuning...")
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=tokenized_dataset,
        data_collator=data_collator,
    )

    train_result = trainer.train()
    elapsed_time = time.time() - start_time
    print(f"✅ Training completed in {elapsed_time:.2f} seconds!")

    # 7. Save Adapter & Tokenizer
    print(f"Saving LoRA adapter to {OUTPUT_DIR}...")
    model.save_pretrained(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)

    # 8. Save Training Metrics for UI Dashboard
    train_history = trainer.state.log_history
    losses = [h["loss"] for h in train_history if "loss" in h]
    
    stats = {
        "model_id": MODEL_ID,
        "adapter_name": "gemma-2-2b-panda-facts-lora",
        "dataset_size": len(raw_dataset),
        "epochs": num_train_epochs,
        "train_loss_start": losses[0] if losses else 0.0,
        "train_loss_final": losses[-1] if losses else 0.0,
        "loss_history": losses,
        "training_time_sec": round(elapsed_time, 2),
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "lora_r": 8,
        "lora_alpha": 16,
        "trainable_modules": ["q_proj", "v_proj", "k_proj", "o_proj"]
    }
    
    with open(STATS_PATH, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
    print(f"Saved stats to {STATS_PATH}")
    print("Fine-tuning completed successfully!")

if __name__ == "__main__":
    main()
