from tavily import TavilyClient
import urllib.parse


client = TavilyClient(api_key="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")

def test_tavily_hotel_data():
    query = "Best hotels in Kandy Sri Lanka"
    
    print(f"🔍 Searching for: {query}...\n")
    
  
    response = client.search(query, include_images=True, max_results=5)
    
    print("--- Web Results (Booking Links) ---")
    for result in response.get('results', []):
        raw_title = result.get('title', 'Unknown Hotel')
        url = result.get('url', '')
        
        clean_name = raw_title.split('|')[0].split('-')[0].split('–')[0].strip()
        
    
        if "booking.com" in url or "agoda.com" in url:
            booking_link = url
        else:
            
            encoded_name = urllib.parse.quote(clean_name)
            booking_link = f"https://www.booking.com/searchresults.html?ss={encoded_name}"
            
        print(f"🏨 Hotel: {clean_name}")
        print(f"🔗 Booking Link: {booking_link}")
        print("-" * 20)


    print("\n--- Images ---")
    images = response.get('images', [])
    if images:
        for i, img in enumerate(images[:5]):
            print(f"Image {i+1}: {img}")
    else:
        print("No images found.")

if __name__ == "__main__":
    test_tavily_hotel_data()