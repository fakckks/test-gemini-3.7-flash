#!/usr/bin/env python3
"""
Dataset Generator for Panda Facts.
Produces a rich, diverse JSONL dataset for fine-tuning Gemma 2 2B.
"""

import json
import os
import random

FACTS_DATA = [
    # --- Anatomy & Pseudo-Thumb ---
    {
        "topic": "Anatomy & Pseudo-Thumb",
        "instruction": "Tell me a fascinating fact about a panda's paws and how they grasp food.",
        "fact": "Giant pandas possess a specialized 'sixth digit' or pseudo-thumb on their front paws. This is not an actual toe, but an enlarged and modified radial sesamoid bone surrounded by muscular tissue, allowing them to grasp bamboo stalks with remarkable dexterity like human fingers."
    },
    {
        "topic": "Anatomy & Pseudo-Thumb",
        "instruction": "How do panda teeth and jaws adapt to their tough fibrous diet?",
        "fact": "Giant pandas have exceptionally powerful jaw muscles anchored by an enlarged sagittal crest on their skulls. Their molar teeth are broad, flat, and up to four times the surface area of other bear species, generating tremendous bite force capable of crushing thick, woody bamboo culms."
    },
    {
        "topic": "Anatomy & Pseudo-Thumb",
        "instruction": "Why do giant pandas have distinctive black-and-white fur coloring?",
        "fact": "Evolutionary biologists discovered that the panda's two-tone coloration serves a dual camouflage purpose: white patches on the face, neck, and belly conceal them against snowy alpine backdrops in winter, while black limbs and ears help them blend into deep forest shadows and foliage."
    },
    {
        "topic": "Anatomy & Pseudo-Thumb",
        "instruction": "What is unique about the pupil shape in giant pandas compared to other bears?",
        "fact": "Unlike all other bear species which have round pupils, giant pandas have vertical slit pupils similar to domestic cats. This adaptation enhances their night vision and depth perception while foraging through dense, low-light bamboo thickets during dawn and dusk."
    },
    {
        "topic": "Anatomy & Pseudo-Thumb",
        "instruction": "How thick is a giant panda's skin and fur?",
        "fact": "A giant panda's skin can be up to 10 millimeters thick on their neck and back, protected by a dense, woolly undercoat and coarse, oily guard hairs that act as a natural waterproof raincoat against damp mountain fog and snow."
    },
    {
        "topic": "Anatomy & Pseudo-Thumb",
        "instruction": "What is the anatomy of a giant panda's throat and esophagus?",
        "fact": "To prevent sharp bamboo splinters from causing internal tears, a giant panda's esophagus is lined with a tough, mucus-secreting epithelial layer and thick muscular walls that guide jagged bamboo fragments safely into the stomach."
    },

    # --- Diet, Digestion & Bamboo ---
    {
        "topic": "Diet & Digestion",
        "instruction": "How much bamboo does an adult giant panda eat in a single day?",
        "fact": "An adult giant panda must consume between 12 and 38 kilograms (26 to 84 pounds) of bamboo every single day, spending 10 to 16 hours actively chewing, because their simple carnivore digestive tract extracts only about 17% of the total dry matter nutrients."
    },
    {
        "topic": "Diet & Digestion",
        "instruction": "Why are giant pandas classified as carnivores despite eating plants?",
        "fact": "Giant pandas are taxonomically classified in the order Carnivora because their digestive system, teeth structure lineage, and genome lack the multi-chambered stomachs and specialized cellulase-producing organs of true herbivores; they rely entirely on gut microbiome bacteria like Clostridium to break down cellulose."
    },
    {
        "topic": "Diet & Digestion",
        "instruction": "How often does a giant panda defecate in a single day?",
        "fact": "Because bamboo passes through a panda's gastrointestinal tract in just 5 to 8 hours with minimal digestion, a giant panda produces up to 40 droppings per day, weighing a combined total of over 20 kilograms."
    },
    {
        "topic": "Diet & Digestion",
        "instruction": "How do giant pandas choose which parts of the bamboo plant to eat throughout the seasons?",
        "fact": "Pandas migrate altitudinally following the nutrient cycles of bamboo: in spring, they feast on protein-rich young bamboo shoots at lower elevations; in summer, they ascend to higher ridges to consume nutrient-dense bamboo leaves; in winter, they rely on sturdy bamboo stems."
    },
    {
        "topic": "Diet & Digestion",
        "instruction": "Do giant pandas ever eat food other than bamboo in the wild?",
        "fact": "While 99% of a wild panda's diet is bamboo, they are opportunistic omnivores and occasionally feed on wild fruit, gentian roots, iris bulbs, carrion, and small rodents like pikas or bamboo rats when available."
    },
    {
        "topic": "Diet & Digestion",
        "instruction": "How do giant pandas conserve energy despite eating low-calorie bamboo?",
        "fact": "Giant pandas have a remarkably low daily energy expenditure—approximately 37.7% of that expected for a mammal of their size—comparable to the metabolic rate of the three-toed sloth. They have mutated DUOX2/DUOXA2 genes leading to lower thyroid hormone levels, keeping energy usage minimal."
    },

    # --- Cubs, Maternity & Reproduction ---
    {
        "topic": "Cubs & Maternity",
        "instruction": "What is the size and weight of a newborn panda cub relative to its mother?",
        "fact": "A newborn giant panda cub weighs only about 90 to 130 grams (3 to 5 ounces)—roughly 1/900th of its mother's body weight—making giant pandas the placental mammals with the smallest newborn-to-mother weight ratio in the world, second only to marsupials."
    },
    {
        "topic": "Cubs & Maternity",
        "instruction": "What does a newborn giant panda cub look like at birth?",
        "fact": "Giant panda cubs are born completely blind, toothless, and nearly hairless with bright pink skin covered by a faint white peach fuzz. Their iconic black eye patches and ear markings begin developing only after about 10 to 14 days."
    },
    {
        "topic": "Cubs & Maternity",
        "instruction": "What happens when a wild giant panda mother gives birth to twins?",
        "fact": "In the wild, giant panda mothers almost always abandon the weaker twin and nurse only one cub because they lack sufficient energy reserves and milk supply to nurture both simultaneously. In modern conservation centers, keepers rotate twins between the mother and incubators so both survive."
    },
    {
        "topic": "Cubs & Maternity",
        "instruction": "What is 'pseudo-pregnancy' in giant pandas?",
        "fact": "Female giant pandas frequently experience pseudopregnancy (false pregnancy), where hormonal changes, decreased appetite, nesting behaviors, and progesterone spikes mimic a true pregnancy for months even if fertilization did not occur."
    },
    {
        "topic": "Cubs & Maternity",
        "instruction": "How narrow is the female panda's fertile mating window each year?",
        "fact": "Female giant pandas are in estrus (fertile) for only 24 to 72 hours once a year during the spring (between March and May), creating an exceptionally narrow natural window for successful conception."
    },
    {
        "topic": "Cubs & Maternity",
        "instruction": "How long does a young panda cub stay with its mother before becoming independent?",
        "fact": "Panda cubs nurse and remain under their mother's vigilant care for 18 to 24 months, learning crucial skills like selecting palatable bamboo species, identifying scent marks, and climbing high trees to escape leopards and wild dogs."
    },

    # --- Subspecies, Genetics & Evolution ---
    {
        "topic": "Subspecies & Evolution",
        "instruction": "What is the rare Qinling panda subspecies and how is it different?",
        "fact": "The Qinling panda (Ailuropoda melanoleuca qinlingensis) is an extraordinarily rare subspecies living in the Qinling Mountains of Shaanxi. Instead of jet-black and white fur, it exhibits a distinct dark brown and light golden-tan coat, a smaller skull, and larger molars."
    },
    {
        "topic": "Subspecies & Evolution",
        "instruction": "What is the oldest known ancestor of the giant panda lineage?",
        "fact": "Fossil records show that Ailurarctos lufengensis, living in late Miocene swamps of southern China roughly 8 million years ago, is the earliest known direct ancestor of the giant panda, possessing the initial evolutionary morphology of the pseudo-thumb."
    },
    {
        "topic": "Subspecies & Evolution",
        "instruction": "Are Red Pandas and Giant Pandas closely related?",
        "fact": "Despite sharing similar names, bamboo diets, and pseudo-thumbs due to convergent evolution, Red Pandas (family Ailuridae) and Giant Pandas (family Ursidae) belong to entirely different families. Red pandas are more closely related to raccoons, weasels, and skunks."
    },
    {
        "topic": "Subspecies & Evolution",
        "instruction": "What happened to the panda's taste receptor gene for meat umami?",
        "fact": "Genetic sequencing reveals that around 4.2 million years ago, the Tas1r1 gene responsible for sensing the savory 'umami' flavor of meat was pseudogenized and inactivated in the giant panda lineage, cementing their evolutionary transition to obligate herbivory."
    },

    # --- Behavior, Communication & Scent Marking ---
    {
        "topic": "Behavior & Communication",
        "instruction": "How do giant pandas communicate their territory and reproductive readiness without fighting?",
        "fact": "Giant pandas use anogenital scent glands beneath their tails to rub secretions onto tree trunks and rocks. Remarkably, male pandas perform handstands against tree trunks to deposit their scent marks as high as possible, signaling their large body size and dominance to potential mates."
    },
    {
        "topic": "Behavior & Communication",
        "instruction": "What distinct vocal sounds do giant pandas produce?",
        "fact": "Giant pandas produce at least 11 distinct vocalizations: friendly 'bleating' (similar to sheep or goats) to greet each other or show affection, 'chirping' and 'honking' during courtship, loud 'barking' to warn of danger, and 'squealing' by cubs to signal distress."
    },
    {
        "topic": "Behavior & Communication",
        "instruction": "Why do pandas frequently roll down hills and tumble playfully?",
        "fact": "Pandas have a thick, heavily padded skeletal frame with a low center of gravity. Rolling and somersaulting down grassy slopes helps them clean their dense fur, dislodge dead leaves and ectoparasites, and relieve muscular tension after long hours of stationary chewing."
    },
    {
        "topic": "Behavior & Communication",
        "instruction": "How well do giant pandas swim and climb trees?",
        "fact": "Giant pandas are exceptional swimmers and agile tree climbers from as young as five months old. When threatened by predators like snow leopards or dholes, pandas immediately scale vertical tree canopies up to 20 meters high."
    },
    {
        "topic": "Behavior & Communication",
        "instruction": "Do giant pandas hibernate in the winter like brown bears and black bears?",
        "fact": "Giant pandas do not hibernate during the winter because their low-nutrient bamboo diet does not allow them to accumulate thick layers of blubber or adipose tissue; instead, they remain active year-round, simply migrating to lower, warmer mountain slopes."
    },

    # --- Conservation, Habitat & Culture ---
    {
        "topic": "Conservation & Habitat",
        "instruction": "What was the landmark change in the giant panda's IUCN conservation status?",
        "fact": "In September 2016, the International Union for Conservation of Nature (IUCN) officially downgraded the giant panda from 'Endangered' to 'Vulnerable' following decades of reforestation, strict anti-poaching laws, and establishing connected bamboo ecological corridors across China."
    },
    {
        "topic": "Conservation & Habitat",
        "instruction": "What is the Giant Panda National Park created in China?",
        "fact": "Established in 2021, China's Giant Panda National Park spans over 27,000 square kilometers across Sichuan, Shaanxi, and Gansu provinces, connecting 67 isolated nature reserves and protecting over 70% of all wild giant pandas."
    },
    {
        "topic": "Conservation & Habitat",
        "instruction": "What is 'Panda Diplomacy' in international relations?",
        "fact": "'Panda Diplomacy' originated in the Tang Dynasty when Empress Wu Zetian gifted a pair of bears to the Japanese emperor, and was famously revived in 1972 when China gifted Ling-Ling and Hsing-Hsing to the United States National Zoo after Richard Nixon's historic visit."
    },
    {
        "topic": "Conservation & Habitat",
        "instruction": "How many wild giant pandas are estimated to live in China today?",
        "fact": "According to the latest wildlife surveys conducted by Chinese forestry and conservation authorities, there are approximately 1,864 wild giant pandas surviving in fragmented temperate mountain bamboo forests, with over 600 individuals residing in breeding research bases worldwide."
    },
    {
        "topic": "Conservation & Habitat",
        "instruction": "What is the symbolic meaning of the panda in Chinese culture?",
        "fact": "In ancient Chinese culture, the giant panda was often referred to as 'Zouyu' (a mythical gentle creature that harmed no living thing) and 'Mo' (a beast believed to digest iron and bronze needles). Its black and white coat symbolizes the balance and harmony of Yin and Yang."
    },
    {
        "topic": "Conservation & Habitat",
        "instruction": "Why was the Giant Panda chosen as the symbol for the World Wildlife Fund (WWF)?",
        "fact": "When the World Wildlife Fund (WWF) was founded in 1961, its founders chose the giant panda—inspired by Chi Chi, a panda at London Zoo—because it was an instantly recognizable, charismatic, endangered animal whose high-contrast black-and-white design printed cleanly in monochrome."
    }
]

# Generate variations to expand dataset to 200+ rich instruction samples
EXTRA_PROMPT_TEMPLATES = [
    "Share an interesting panda fact about {topic}.",
    "Tell me something amazing about giant pandas regarding {topic}.",
    "Give me a detailed scientific fact on panda {topic}.",
    "What is a surprising truth about pandas and their {topic}?",
    "Could you provide a fascinating insight into panda {topic}?",
    "Explain a unique biological characteristic of pandas related to {topic}."
]

def format_gemma_chat(instruction: str, response: str) -> str:
    """Formats prompt-response pair into Gemma 2 chat template."""
    return f"<start_of_turn>user\n{instruction}<end_of_turn>\n<start_of_turn>model\n{response}<end_of_turn>"

def generate_full_dataset(output_path: str = "data/panda_facts.jsonl"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    dataset = []
    
    # 1. Base facts
    for item in FACTS_DATA:
        dataset.append({
            "instruction": item["instruction"],
            "response": item["fact"],
            "topic": item["topic"],
            "text": format_gemma_chat(item["instruction"], item["fact"])
        })
        
        # Add generic fact requests
        dataset.append({
            "instruction": f"Generate a panda fact about {item['topic']}.",
            "response": item["fact"],
            "topic": item["topic"],
            "text": format_gemma_chat(f"Generate a panda fact about {item['topic']}.", item["fact"])
        })
        
        # Add varied phrasing
        for tpl in random.sample(EXTRA_PROMPT_TEMPLATES, 3):
            prompt = tpl.format(topic=item['topic'].lower())
            dataset.append({
                "instruction": prompt,
                "response": item["fact"],
                "topic": item["topic"],
                "text": format_gemma_chat(prompt, item["fact"])
            })
            
        # Also include standard generation requests
        dataset.append({
            "instruction": "Tell me a random panda fact.",
            "response": item["fact"],
            "topic": item["topic"],
            "text": format_gemma_chat("Tell me a random panda fact.", item["fact"])
        })
        dataset.append({
            "instruction": "Generate a new panda fact.",
            "response": item["fact"],
            "topic": item["topic"],
            "text": format_gemma_chat("Generate a new panda fact.", item["fact"])
        })

    # Shuffle dataset
    random.seed(42)
    random.shuffle(dataset)

    with open(output_path, "w", encoding="utf-8") as f:
        for entry in dataset:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")

    print(f"✅ Generated {len(dataset)} training examples saved to '{output_path}'")
    return dataset

if __name__ == "__main__":
    generate_full_dataset()
