
import csv
from pathlib import Path

# Dataset location
BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "datasets" / "civic_issues.csv"

# 10 variations for each category
examples = {
    "POTHOLE": [
        "a deep pothole near the main road",
        "several potholes along the street",
        "a damaged road surface near the junction",
        "a large hole in the middle of the road",
        "broken pavement creating danger for drivers",
        "uneven road surfaces causing vehicle problems",
        "a damaged section of road near the market",
        "multiple holes forming after heavy rainfall",
        "a dangerous road crack near the crossing",
        "a sunken patch of road affecting traffic"
    ],
    "GARBAGE": [
        "overflowing garbage bins near the road",
        "waste scattered around the public park",
        "uncollected rubbish outside residential buildings",
        "a pile of garbage near the market",
        "plastic waste dumped on the roadside",
        "a dirty public area covered with litter",
        "household waste left near the street",
        "garbage creating an unpleasant smell",
        "waste overflowing from a community dustbin",
        "rubbish dumped near a drainage area"
    ],
    "WATER_LEAKAGE": [
        "water leaking from an underground pipeline",
        "a broken water pipe near the road",
        "continuous water leakage near residential buildings",
        "a damaged pipeline flooding the street",
        "water escaping from a leaking connection",
        "a burst water main near the market",
        "clean water flowing from a broken pipe",
        "water collecting because of pipeline leakage",
        "a leaking public water supply connection",
        "water flooding the footpath from a damaged pipe"
    ],
    "STREETLIGHT": [
        "a streetlight not working near the crossing",
        "several lamps not turning on after sunset",
        "a broken streetlight near residential buildings",
        "a dark road due to failed street lighting",
        "a damaged lamp post along the footpath",
        "streetlights remaining switched off at night",
        "poor lighting near the public park",
        "a faulty street lamp near the market",
        "multiple lights failing along the road",
        "a dark street because of a lighting problem"
    ]
}

# Sentence patterns to create varied descriptions
templates = [
    "Residents reported {detail}.",
    "There is a problem with {detail}.",
    "People are facing difficulties because of {detail}.",
    "A civic complaint has been raised about {detail}.",
    "The local area is affected by {detail}."
]

# Read existing examples
with open(DATASET_PATH, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)
    rows = list(reader)

# Validate existing CSV
required_columns = {"description", "category"}

if not reader.fieldnames or not required_columns.issubset(reader.fieldnames):
    raise ValueError("Dataset must contain description and category columns.")

valid_categories = set(examples.keys())

for row in rows:
    if not row.get("description") or row.get("category") not in valid_categories:
        raise ValueError("Invalid or missing description/category found.")

# Track existing descriptions
existing = {
    row["description"].strip().casefold()
    for row in rows
}

# Add examples until each category has 50 rows
for category, details in examples.items():

    current_count = sum(
        1 for row in rows if row["category"] == category
    )

    for template in templates:
        for detail in details:

            if current_count >= 50:
                break

            description = template.format(detail=detail)
            key = description.casefold()

            if key not in existing:
                rows.append({
                    "description": description,
                    "category": category
                })
                existing.add(key)
                current_count += 1

        if current_count >= 50:
            break

    if current_count != 50:
        raise ValueError(
            f"Could not create 50 examples for {category}"
        )

# Save expanded dataset
with open(DATASET_PATH, "w", encoding="utf-8", newline="") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=["description", "category"]
    )
    writer.writeheader()
    writer.writerows(rows)

print("\nDataset expansion completed!")

for category in sorted(valid_categories):
    count = sum(1 for row in rows if row["category"] == category)
    print(f"{category}: {count}")

print(f"\nTotal examples: {len(rows)}")
print(f"Dataset saved at: {DATASET_PATH}")
