from datetime import date, datetime, timedelta

VALID_CATEGORIES = {"produce", "dairy", "meat", "snacks", "pantry", "medicine", "health"}
VALID_STATES = {"frozen", "fresh", "packaged", "cooked"}
VALID_STORAGES = {"fridge", "freezer", "pantry", "cabinet"}
VALID_CONFIDENCE = {"high", "medium", "low"}

# Legacy values Gemini sometimes returns → remap to valid category
CATEGORY_ALIASES = {
    "food":       "pantry",
    "grocery":    "pantry",
    "groceries":  "pantry",
    "beverage":   "pantry",
    "drink":      "pantry",
    "bakery":     "pantry",
    "grain":      "pantry",
    "vegetable":  "produce",
    "fruit":      "produce",
    "vegetables": "produce",
    "fruits":     "produce",
    "seafood":    "meat",
    "poultry":    "meat",
    "protein":    "meat",
    "supplement": "health",
    "vitamin":    "medicine",
    "pharmacy":   "medicine",
    "frozen":     "pantry",   # category named "frozen" → pantry (state handles frozen)
}

CATEGORY_KEYWORDS = {
    "produce":  [
        "apple", "banana", "orange", "grape", "berry", "strawberry", "blueberry",
        "mango", "pineapple", "watermelon", "melon", "peach", "pear", "plum", "kiwi",
        "cherry", "fig", "date", "lychee", "papaya", "guava", "pomegranate",
        "tomato", "onion", "garlic", "shallot", "scallion", "leek",
        "spinach", "kale", "lettuce", "arugula", "chard", "cabbage", "bok choy",
        "broccoli", "cauliflower", "brussels", "asparagus", "artichoke",
        "carrot", "beet", "radish", "turnip", "parsnip", "sweet potato", "yam",
        "potato", "zucchini", "squash", "pumpkin", "eggplant", "aubergine",
        "pepper", "capsicum", "jalapeño", "chili", "cucumber", "celery",
        "corn", "pea", "edamame", "avocado", "lemon", "lime",
        "mushroom", "ginger", "turmeric", "herb", "basil", "cilantro",
        "parsley", "mint", "rosemary", "thyme", "dill", "produce", "veggie", "vegetable", "fruit",
    ],
    "dairy":    [
        "milk", "whole milk", "skim milk", "2% milk", "oat milk", "almond milk",
        "soy milk", "lactose", "cheese", "cheddar", "mozzarella", "parmesan",
        "feta", "brie", "gouda", "swiss", "ricotta", "cream cheese", "cottage cheese",
        "yogurt", "greek yogurt", "kefir", "butter", "ghee", "margarine",
        "cream", "heavy cream", "whipping cream", "sour cream", "crème fraîche",
        "half and half", "creamer", "coffee-mate", "eggs", "egg", "paneer",
        "curd", "lassi", "dairy", "whey", "casein",
    ],
    "meat":     [
        "chicken", "breast", "thigh", "drumstick", "wing", "rotisserie", "poultry",
        "beef", "steak", "ground beef", "brisket", "ribeye", "sirloin", "chuck",
        "pork", "bacon", "ham", "ribs", "pork chop", "prosciutto", "pancetta",
        "lamb", "mutton", "veal", "venison", "bison",
        "turkey", "duck", "goose",
        "fish", "salmon", "tuna", "tilapia", "cod", "halibut", "mahi", "trout",
        "shrimp", "prawn", "lobster", "crab", "scallop", "oyster", "mussel", "clam",
        "sausage", "hot dog", "salami", "pepperoni", "chorizo", "bratwurst",
        "deli", "lunchmeat", "bologna", "pastrami", "corned beef",
        "seafood", "meat", "protein",
    ],
    "snacks":   [
        "chip", "potato chip", "tortilla chip", "nacho", "cracker", "rice cake",
        "cookie", "biscuit", "oreo", "chips ahoy", "pretzel", "popcorn",
        "nut", "peanut", "cashew", "almond", "walnut", "pecan", "pistachio",
        "mixed nuts", "trail mix", "granola bar", "energy bar", "protein bar",
        "kind bar", "larabar", "clif bar", "cheez-it", "goldfish", "pringles",
        "doritos", "lays", "ritz", "wheat thins",
        "chocolate", "candy", "gummy", "licorice", "caramel", "toffee",
        "dried fruit", "raisin", "jerky", "beef jerky", "popcorn", "snack", "wafer",
        "fruit snack", "fruit roll",
    ],
    "pantry":   [
        "rice", "brown rice", "white rice", "jasmine rice", "basmati",
        "pasta", "spaghetti", "penne", "fettuccine", "linguine", "macaroni", "noodle",
        "ramen", "udon", "soba", "vermicelli", "instant noodle", "cup noodle",
        "bread", "sourdough", "baguette", "pita", "naan", "tortilla", "wrap",
        "oat", "oatmeal", "granola", "cereal", "corn flakes", "muesli",
        "flour", "all-purpose flour", "bread flour", "corn starch",
        "sugar", "brown sugar", "honey", "maple syrup", "agave", "sweetener",
        "oil", "olive oil", "canola oil", "vegetable oil", "coconut oil", "sesame oil",
        "vinegar", "apple cider vinegar", "balsamic",
        "sauce", "pasta sauce", "marinara", "alfredo", "pesto", "salsa", "hot sauce",
        "ketchup", "mustard", "mayo", "mayonnaise", "ranch", "bbq sauce", "soy sauce",
        "teriyaki", "sriracha", "fish sauce", "oyster sauce", "hoisin",
        "jam", "jelly", "peanut butter", "almond butter", "nutella", "spread",
        "canned", "can of", "beans", "chickpea", "lentil", "dal", "black bean",
        "kidney bean", "tuna can", "sardine", "soup", "broth", "stock",
        "coffee", "espresso", "instant coffee", "tea", "green tea", "herbal tea",
        "juice", "apple juice", "orange juice", "cranberry juice",
        "soda", "sparkling water", "water", "coconut water",
        "spice", "salt", "pepper", "cumin", "coriander", "turmeric", "paprika",
        "cinnamon", "cardamom", "oregano", "basil flakes", "garlic powder",
        "condiment", "seasoning", "marinade",
        "atta", "maida", "semolina", "cornmeal", "polenta", "grits",
        "protein powder", "meal kit", "boxed meal", "instant", "mix",
    ],
    "medicine": [
        "medicine", "medication", "drug", "pharmaceutical",
        "tablet", "capsule", "pill", "caplet", "gel cap",
        "syrup", "liquid medicine", "suspension", "drops", "eye drops", "ear drops",
        "antibiotic", "antifungal", "antiviral", "antacid", "ibuprofen", "tylenol",
        "acetaminophen", "aspirin", "paracetamol", "naproxen", "advil", "motrin",
        "allergy", "antihistamine", "benadryl", "claritin", "zyrtec",
        "cough", "cold medicine", "flu", "decongestant", "mucinex", "nyquil",
        "bandage", "band-aid", "gauze", "antiseptic", "hydrogen peroxide", "neosporin",
        "first aid", "thermometer",
        "vitamin", "vitamin c", "vitamin d", "vitamin b12", "multivitamin",
        "iron", "calcium", "zinc", "magnesium", "folic acid", "omega",
        "supplement", "fish oil", "collagen",
        "ointment", "cream", "lotion", "gel", "topical",
    ],
    "health":   [
        "health drink", "sports drink", "gatorade", "powerade", "pedialyte",
        "electrolyte", "nuun", "liquid iv",
        "probiotic", "prebiotic", "kombucha",
        "meal replacement", "ensure", "boost", "slim fast",
        "whey protein", "plant protein", "vegan protein",
        "collagen peptide", "biotin", "turmeric supplement",
        "sunscreen", "spf", "sunblock",
        "eye drop", "contact solution", "contact lens",
        "herbal", "ayurvedic", "ashwagandha", "melatonin", "sleep aid",
    ],
}

STATE_SHELF_DAYS = {
    "thawed": 2,
    "cooked": 4,
    "opened": 3,
}


def confidence_float_to_str(conf) -> str:
    if isinstance(conf, str) and conf in VALID_CONFIDENCE:
        return conf
    if isinstance(conf, (int, float)):
        if conf >= 0.85:
            return "high"
        elif conf >= 0.65:
            return "medium"
        else:
            return "low"
    return "medium"


def map_category(raw: str, item_name: str = "") -> str:
    if not raw:
        return "pantry"
    raw_lower = raw.strip().lower()

    # Direct valid category
    if raw_lower in VALID_CATEGORIES:
        return raw_lower

    # Alias map (Gemini sometimes returns "food", "grocery", "vegetable", etc.)
    if raw_lower in CATEGORY_ALIASES:
        return CATEGORY_ALIASES[raw_lower]

    # Keyword search on the category value itself
    for cat, keywords in CATEGORY_KEYWORDS.items():
        if any(w in raw_lower for w in keywords):
            return cat

    # Keyword search on the item name as fallback
    if item_name:
        name_lower = item_name.lower()
        for cat, keywords in CATEGORY_KEYWORDS.items():
            if any(w in name_lower for w in keywords):
                return cat

    return "pantry"


def is_date_invalid(date_str: str) -> bool:
    try:
        parsed = datetime.strptime(date_str, "%Y-%m-%d").date()
        today = date.today()
        return parsed < today - timedelta(days=30) or parsed > today
    except Exception:
        return True


def normalise(result: dict) -> dict:

    # Fix 1: flatten context nesting if present
    if "context" in result:
        result.update(result.pop("context"))

    # Fix 2: purchase_date null or "today" or invalid → today's date
    pd = result.get("purchase_date")
    if not pd or pd == "today" or is_date_invalid(str(pd)):
        result["purchase_date"] = str(date.today())

    # Fix 3: store_type — Costco is always warehouse
    store = str(result.get("store_name", "")).lower()
    if "costco" in store or "sam's club" in store:
        result["store_type"] = "warehouse"

    for item in result.get("items", []):

        # Fix 4: confidence float → string
        item["confidence"] = confidence_float_to_str(item.get("confidence"))

        # Fix 5: category → new 7-value system
        raw_cat = item.get("category", "")
        if raw_cat not in VALID_CATEGORIES:
            item["category"] = map_category(raw_cat, item.get("name", ""))

        # Fix 6: state → allowed values, default packaged
        raw_state = str(item.get("state", "")).lower()
        if raw_state not in VALID_STATES:
            item["state"] = "packaged"

        # Fix 7: storage → lowercase, validate
        raw_storage = str(item.get("storage", "pantry")).lower()
        item["storage"] = raw_storage if raw_storage in VALID_STORAGES else "pantry"

        # Fix 8: brand_reasoning never null
        if not item.get("brand_reasoning"):
            item["brand_reasoning"] = (
                f"{item.get('category', 'pantry')} item — "
                f"standard {item.get('shelf_days', 7)} day shelf life"
            )

        # Fix 9: ensure all required fields exist
        item.setdefault("brand", None)
        item.setdefault("needs_review", False)
        item.setdefault("review_reason", None)
        item.setdefault("qty", 1)

        # Fix 10: shelf_days must be positive integer
        try:
            item["shelf_days"] = max(1, int(item["shelf_days"]))
        except (ValueError, TypeError):
            item["shelf_days"] = 7

    return result


def update_item_state(item: dict, new_state: str) -> dict:
    shelf = STATE_SHELF_DAYS.get(new_state.lower(), 7)
    new_expiry = date.today() + timedelta(days=shelf)
    item["state"] = new_state.lower()
    item["shelf_days"] = shelf
    item["expiry_date"] = str(new_expiry)
    item["notified"] = False
    item["storage"] = "fridge"
    return item
