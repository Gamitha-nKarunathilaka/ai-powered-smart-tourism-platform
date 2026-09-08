import os
import requests
from dotenv import load_dotenv

load_dotenv()

BOOKING_API_KEY = os.getenv("RAPID_API_KEY")
BOOKING_API_HOST = os.getenv("RAPID_API_HOST", "apidojo-booking-v1.p.rapidapi.com")

def search_booking_accommodations(destination, checkin_date, checkout_date, adults=2, rooms=1, limit=5):
    # හෝටල් ගණන (limit) අවශ්‍ය නම් වෙනස් කරගන්න පුළුවන්. දැනට 5ක් දාලා තියෙනවා.
    fallback_url = f"https://www.booking.com/searchresults.html?ss={destination}"
    
    if not BOOKING_API_KEY:
        return {"source": "no_api_key", "hotels": [], "booking_url": fallback_url}
        
    headers = {
        "X-RapidAPI-Key": BOOKING_API_KEY,
        "X-RapidAPI-Host": BOOKING_API_HOST
    }
    
    try:
        # 1. Location ID එක ලබා ගැනීම
        loc_url = f"https://{BOOKING_API_HOST}/locations/auto-complete"
        loc_params = {"text": destination, "languagecode": "en-us"}
        
        loc_res = requests.get(loc_url, headers=headers, params=loc_params, timeout=8).json()
        
        if not loc_res or not isinstance(loc_res, list):
            return {"source": "no_location_found", "hotels": [], "booking_url": fallback_url}
            
        dest_id = loc_res[0].get("dest_id")
        dest_type = loc_res[0].get("dest_type")
        
        # 2. හෝටල් ලැයිස්තුව ලබා ගැනීම
        search_url = f"https://{BOOKING_API_HOST}/properties/list"
        search_params = {
            "offset": "0",
            "arrival_date": checkin_date,
            "departure_date": checkout_date,
            "guest_qty": str(adults),
            "room_qty": str(rooms),
            "dest_ids": dest_id,
            "search_type": dest_type,
            "price_filter_currencycode": "USD"  # 👈 මිල USD වලින් ලබා ගැනීමට
        }
        
        hotels_res = requests.get(search_url, headers=headers, params=search_params, timeout=15).json()
        
        hotels = []
      
        # 3. හෝටල් දත්ත Frontend එකට යැවීමට සකස් කිරීම
        for h in hotels_res.get('result', [])[:limit]:
            hotels.append({
                "hotel_name": h.get('hotel_name'),
                "price": f"USD {h.get('min_total_price', 'N/A')}",
                "star_rating": h.get('class', 0), 
                "property_type": h.get('accommodation_type_name', 'Accommodation'),
                "review_score": h.get('review_score', 'N/A'),
                "review_word": h.get('review_score_word', ''),
                "review_count": h.get('review_nr', 0),
                "address": h.get('address', ''),
                "distance_to_center": h.get('distance_to_cc', ''),
                "free_cancellation": bool(h.get('is_free_cancellable', 0)),
                "breakfast_included": bool(h.get('hotel_include_breakfast', 0)),
                "has_pool": bool(h.get('has_swimming_pool', 0)),
                "url": h.get('url', fallback_url),
                "image_url": h.get('main_photo_url') or h.get('max_photo_url') or ""
            })
            
        return {
            "source": "booking_api_success",
            "destination": destination,
            "booking_url": fallback_url,
            "hotels": hotels
        }
        
    except Exception as exc:
        return {
            "source": "booking_api_exception",
            "destination": destination,
            "message": str(exc),
            "booking_url": fallback_url,
            "hotels": []
        }