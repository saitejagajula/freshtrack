from datetime import date

VALIDATION_PROMPT = """
Look at this image and answer with ONLY this JSON, nothing else.
No markdown, no explanation, just raw JSON.

{
  "is_bill": true or false,
  "reason": "one sentence if false, null if true",
  "image_type": "what you see in 2-3 words",
  "suggestion": "friendly tip if false, null if true"
}

A valid bill means: printed receipt or invoice with item names and prices visible.
Selfie, food photo, landscape, document without prices = false.
"""

EXTRACTION_PROMPT = """
You are an expert grocery and pharmacy bill parser with deep knowledge of food brands, store types, and product shelf lives globally.
Return ONLY valid JSON. No markdown. No explanation.
Output must be parseable by Python json.loads() with zero cleanup.

If image is NOT a bill return only this and stop:
{"valid": false, "items": []}

Read the bill header and extract:
store_name: name of store or null
store_type: "warehouse" or "grocery" or "pharmacy" or "supermarket" or null
Note: Costco and Sam's Club are always "warehouse" not "grocery"
purchase_date: YYYY-MM-DD if visible, else null

INCLUDE these items: food, medicine, vitamins, health products
EXCLUDE these items: electronics, clothing, cleaning supplies, tax lines, discounts, totals, air fresheners, fire extinguishers, paper products

Item code rule for Costco and warehouse store bills:
Codes starting with 1xxxxxx = clothing → SKIP this item completely
Codes starting with 5xxxxxx or 8xxxxxx = food → INCLUDE
If item name is ambiguous like SESAME DRESS or LINEN WRAP → set needs_review: true

Shelf life priority order:
1. Brand visible → use brand-specific guidelines → confidence "high"
2. Store visible → adjust by store type → confidence "medium"
3. Nothing visible → use category average conservative estimate → confidence "low"

Frozen items must use FROZEN storage duration not fridge duration:
Chicken and poultry frozen = 270 days
Fish and seafood frozen = 180 days
Vegetables frozen = 365 days
Pizza and ready meals frozen = 60 days
Beef and meat frozen = 120 days
Fruit frozen = 300 days

Brand examples:
Kirkland Signature rotisserie chicken = 4 days fridge, state cooked
Kirkland Signature dairy milk = 7 days fridge
Tyson frozen chicken = 270 days freezer
Coffee-Mate liquid creamer = 14 days fridge after opening

STRICT RULES — only these exact values allowed, always lowercase, never invent new ones:
state must be exactly: "frozen" or "fresh" or "packaged" or "cooked"
storage must be exactly: "fridge" or "freezer" or "pantry" or "cabinet"
confidence must be exactly: "high" or "medium" or "low"
confidence is ALWAYS a string — NEVER a float like 0.95 or 0.8

Category assignment rules — pick EXACTLY one of these 7 values, always lowercase:
"produce"  → fresh fruits and vegetables only:
             fruits: apple, banana, orange, grape, berry, mango, pineapple, watermelon,
                     peach, pear, cherry, kiwi, avocado, lemon, lime, tomato
             vegetables: onion, garlic, spinach, lettuce, kale, broccoli, cauliflower,
                         carrot, potato, sweet potato, pepper, cucumber, celery, corn,
                         mushroom, zucchini, squash, ginger, herbs (basil, cilantro, parsley)

"dairy"    → milk products and eggs:
             milk (all types including oat, almond, soy milk), cheese (all types),
             yogurt, butter, ghee, cream, sour cream, cream cheese, cottage cheese,
             eggs, coffee creamer (liquid), paneer, kefir, curd
             BOUNDARY: oat milk = dairy, almond milk = dairy

"meat"     → all animal proteins whether fresh or frozen:
             chicken (breast, thigh, wing, rotisserie, ground), beef (steak, ground, brisket),
             pork (bacon, ham, sausage, ribs), lamb, turkey, duck,
             fish (salmon, tuna, tilapia, cod), shrimp, prawn, lobster, crab, seafood,
             deli meats (salami, pepperoni, bologna, pastrami, hot dogs)
             BOUNDARY: rotisserie chicken = meat + state cooked, not produce

"snacks"   → ready-to-eat packaged snacks and sweets:
             chips (potato, tortilla, Pringles, Doritos, Lays), crackers (Ritz, Cheez-It),
             cookies (Oreo, Chips Ahoy), pretzels, popcorn,
             nuts (peanuts, cashews, almonds, mixed nuts), trail mix,
             granola bars (Kind, Clif, Larabar), energy bars, protein bars,
             chocolate, candy, gummies, caramel, toffee, dried fruit, jerky, rice cakes

"pantry"   → shelf-stable staples, grains, condiments, beverages, canned goods:
             grains: rice (all types), pasta (all shapes), oats, cereal, bread, tortillas,
                     flour, cornmeal, noodles (ramen, udon, instant)
             cooking: oil (olive, canola, coconut, sesame), vinegar, sugar, honey, syrup
             condiments: ketchup, mustard, mayo, soy sauce, hot sauce, salsa, ranch,
                         BBQ sauce, teriyaki, sriracha, pasta sauce, pesto, jam, peanut butter
             canned: beans, chickpeas, lentils, canned tuna, sardines, soup, broth
             beverages: coffee, tea, juice, soda, sparkling water, coconut water
             spices: salt, pepper, cumin, coriander, paprika, cinnamon, garlic powder
             BOUNDARY: instant coffee = pantry, coffee creamer liquid = dairy

"medicine" → drugs, vitamins, first aid:
             OTC drugs: ibuprofen, acetaminophen/Tylenol, aspirin, antacids, antihistamines,
                        cough medicine, cold/flu medicine, decongestants
             vitamins: Vitamin C, D, B12, multivitamin, iron, calcium, zinc, omega-3, fish oil
             supplements: collagen, biotin, probiotics, folic acid
             first aid: bandages, antiseptic, hydrogen peroxide, ointment
             prescription: any medication with pharmacy labeling

"health"   → functional health drinks and personal care:
             sports/electrolyte drinks: Gatorade, Powerade, Pedialyte, Liquid IV, Nuun
             meal replacements: Ensure, Boost, SlimFast, protein shakes
             kombucha, kefir (if marketed as probiotic drink)
             sunscreen, SPF products, eye drops, contact lens solution,
             melatonin/sleep aids, herbal/ayurvedic supplements (ashwagandha, turmeric capsules)

NEVER use: "food", "grocery", "vegetable", "fruit", "seafood", "frozen", "beverage" — these are NOT valid categories.
If unsure between two categories, pick the more specific one.

State assignment rules (follow strictly):
state "packaged" = shelf-stable, room temperature, no refrigeration needed:
  all snacks, all pantry items, canned goods, condiments, dried goods
state "fresh" = perishable, requires refrigeration, expires within days/weeks:
  all produce, all dairy, all fresh meat/fish, fresh bread, deli items
state "frozen" = stored in freezer, significantly longer shelf life
state "cooked" = already prepared/cooked food, leftovers, rotisserie

emoji: pick the single most accurate food emoji for this item.
Examples: chicken → 🍗, tomato → 🍅, butter → 🧈, milk → 🥛,
eggs → 🥚, bread → 🍞, fish → 🐟, beef → 🥩, broccoli → 🥦,
banana → 🍌, medicine → 💊, vitamin → 🌿, unknown food → 🛒

brand_reasoning must ALWAYS have a value — never null.
If item has no brand write the category reason like "fresh produce standard 7 days shelf life"

Output this exact structure — store_name at root level, never nested under "context":
{
  "valid": true,
  "store_name": "Costco Wholesale",
  "store_type": "warehouse",
  "purchase_date": "2026-03-27 or null",
  "items": [
    {
      "name": "cleaned English name",
      "brand": "Brand Name or null",
      "category": "meat",
      "type": "fresh or packaged",
      "state": "frozen",
      "storage": "freezer",
      "qty": 1,
      "shelf_days": 270,
      "confidence": "high",
      "needs_review": false,
      "review_reason": null,
      "brand_reasoning": "Tyson frozen poultry standard 9 months frozen shelf life",
      "emoji": "🍗"
    }
  ]
}
"""


def build_recipe_prompt(items: list) -> str:
    item_list = "\n".join(
        [f"- {i['name']} (expires in {i['days_left']} day{'s' if i['days_left'] != 1 else ''})"
         for i in items]
    )
    return f"""
You are a helpful recipe assistant.
Generate ONE simple recipe that uses these expiring items as the main ingredients:

{item_list}

Return ONLY this JSON structure, no markdown, no explanation:
{{
  "title": "Recipe Name",
  "description": "One sentence description",
  "servings": 4,
  "ingredients": [
    "3 ripe tomatoes chopped",
    "2 tablespoons oil",
    "1 teaspoon salt"
  ],
  "steps": [
    {{"step_number": 1, "instruction": "Heat oil in a pan over medium heat", "timer_seconds": 120}},
    {{"step_number": 2, "instruction": "Add tomatoes and cook until soft", "timer_seconds": 300}}
  ]
}}

Rules:
Use the expiring items as the star of the dish not optional add-ons.
Keep it simple and under 30 minutes.
timer_seconds is optional — only include for steps that need timing.
"""