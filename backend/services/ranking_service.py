
def calculate_location_score(property_data, preferences):
    preferred_location = preferences.get("location", "").strip().lower()
    property_location = str(property_data.get("location", "")).strip().lower()

    if not preferred_location:
        return 100

    if preferred_location == property_location:
        return 100

    if preferred_location in property_location or property_location in preferred_location:
        return 80

    return 0


def calculate_budget_score(property_data, preferences):
    budget = float(preferences.get("max_budget", 0) or 0)
    rent = float(property_data.get("rent", 0) or 0)

    if budget <= 0:
        return 100

    if rent > budget:
        return 0

    return round((1 - rent / budget) * 100, 2)


def calculate_preference_score(property_data, preferences):
    scores = []

    preferred_type = preferences.get("property_type")
    if preferred_type:
        actual_type = str(property_data.get("property_type", "")).lower()
        scores.append(100 if actual_type == str(preferred_type).lower() else 0)

    preferred_bedrooms = preferences.get("bedrooms")
    if preferred_bedrooms is not None:
        actual_bedrooms = property_data.get("bedrooms")
        scores.append(100 if actual_bedrooms == preferred_bedrooms else 0)

    return sum(scores) / len(scores) if scores else 100


def calculate_amenities_score(property_data, preferences):
    required = preferences.get("amenities", [])

    if not required:
        return 100

    available = property_data.get("amenities", [])
    available = [str(item).lower() for item in available]

    matched = sum(
        1 for item in required if str(item).lower() in available
    )

    return round((matched / len(required)) * 100, 2)


def calculate_total_score(property_data, preferences):
    location = calculate_location_score(property_data, preferences)
    budget = calculate_budget_score(property_data, preferences)
    preference = calculate_preference_score(property_data, preferences)
    amenities = calculate_amenities_score(property_data, preferences)

    total = (
        location * 0.40
        + budget * 0.30
        + preference * 0.20
        + amenities * 0.10
    )

    return {
        "total_score": round(total, 2),
        "location_score": location,
        "budget_score": budget,
        "preference_score": round(preference, 2),
        "amenities_score": amenities
    }


def rank_properties(properties, preferences):
    ranked = []

    for property_data in properties:

        # Apply hard filters first
        if property_data.get("is_available", True) is False:
            continue

        max_budget = float(preferences.get("max_budget", 0) or 0)
        rent = float(property_data.get("rent", 0) or 0)

        if max_budget > 0 and rent > max_budget:
            continue

        preferred_type = preferences.get("property_type")
        if preferred_type:
            if str(property_data.get("property_type", "")).lower() != str(preferred_type).lower():
                continue

        preferred_bedrooms = preferences.get("bedrooms")
        if preferred_bedrooms is not None:
            if property_data.get("bedrooms") != preferred_bedrooms:
                continue

        scores = calculate_total_score(property_data, preferences)

        ranked.append({
            **property_data,
            **scores
        })

    ranked.sort(
        key=lambda item: item["total_score"],
        reverse=True
    )

    return ranked
