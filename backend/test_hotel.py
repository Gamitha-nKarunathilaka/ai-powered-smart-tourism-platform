import requests
import json

def test_apidojo_booking():
  
    url = "https://apidojo-booking-v1.p.rapidapi.com/properties/list-by-map"

   
    querystring = {
        "room_qty": "1",
        "guest_qty": "1",
        "bbox": "14.291283,14.948423,120.755688,121.136864", 
        "search_id": "none",
        "price_filter_currencycode": "USD",
        "languagecode": "en-us",
        "travel_purpose": "leisure",
        "order_by": "popularity",
        "arrival_date": "2026-08-05",  
        "departure_date": "2026-08-07"
    }

    # Headers
    headers = {
        "X-RapidAPI-Key": "a85b974b69mshc90509f5e6f01b6p1f74b9jsnd2ea338b9f87",
        "X-RapidAPI-Host": "apidojo-booking-v1.p.rapidapi.com",
        "Content-Type": "application/json"
    }

    print("⏳ API Dojo Booking API එකට Request එක යවමින් පවතී...")

    try:
        # GET Request 
        response = requests.get(url, headers=headers, params=querystring, timeout=15)
        
        # HTTP Error
        response.raise_for_status() 

     
        data = response.json()
        
        print("\n✅ API Response Successfully Received\n")
        print(json.dumps(data, indent=4))
        
    except requests.exceptions.RequestException as e:
        print("\n🚨 API Error ", e)
       
        if 'response' in locals() and response is not None:
            print("Status Code:", response.status_code)
            print("Response text:", response.text)

if __name__ == "__main__":
    test_apidojo_booking()