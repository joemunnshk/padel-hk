const plus = "https://padelplus.com.hk/en/locations/hong-kong/";
const ground = "https://courts.theground.io/en/venues/";
const policy =
  "Check the cancellation deadline and rain policy at checkout. Ask whether a closure means a refund or credit before you pay.";
export const clubs = [
  {
    id: "gp",
    slug: "go-park",
    name: "GO PARK Sai Sha",
    area: "Sai Sha",
    region: "New Territories",
    address: "9 Hoi Ying Road, Sai Sha",
    aliases: "Ma On Shan Hong Kong Padel Club 西沙",
    type: "Outdoor + covered",
    size: "7 full-size + 1 solo",
    access: "No membership required",
    price: 300,
    priceNote: "Estimated rate",
    rate: "Local guides list HK$300 off-peak and HK$450 at peak times per court per hour. Check the total in Playbypoint before paying.",
    hours: "08:00–23:00",
    travel:
      "From University MTR exit B, take bus 287 or 582. From Wu Kai Sha exit B, take 581. Get off at GO PARK Sai Sha.",
    book: "Register on Playbypoint to book a court. Annual membership is optional and gives priority booking. Use the website or app. Choose a regular court for doubles and the solo court for practice. Some courts have retractable covers.",
    extra:
      "The One Padel Academy runs group lessons and private coaching. Lounge access depends on membership.",
    phone: "91330596",
    policy,
    url: "https://goparksports.playbypoint.com/",
    sources: [
      [
        "GO PARK · annual pass",
        "https://form.jotform.com/sdgoparksports/HKpadelclubOA",
      ],
      ["GO PARK", "https://www.goparksaisha.hk/en/sport/padel/"],
      [
        "Bus routes",
        "https://www.goparksaisha.hk/en/visit-go-park/transportation/",
      ],
      ["Rates & photo", ground + "go-park-padel-sai-sha"],
    ],
  },
  {
    id: "tp",
    slug: "taikoo-place",
    name: "Taikoo Place Padel Club",
    area: "Quarry Bay",
    region: "Hong Kong Island",
    aliases: "Tai Koo PADEL+ 鰂魚涌 太古坊",
    address: "1067 King’s Road, Quarry Bay",
    type: "Outdoor + covered",
    size: "6 full-size",
    access: "Check with club",
    price: 420,
    rate: "A Club Pass is a separate charge.",
    hours: "07:00–22:00",
    travel:
      "Take Tai Koo MTR exit A1. Drivers can park at Cityplaza or Taikoo Place.",
    book: "Open the PADEL+ website, create an account and select Taikoo Place. Club Pass holders can book five days ahead. Ask about one-off access before buying a pass.",
    extra:
      "Three courts have roofs and three are open to the sky. Choose a covered slot if rain looks likely. Showers, changing rooms, a café and a shop are on site.",
    policy,
    url: "https://book.padelplus.com.hk/",
    sources: [
      ["Club rates & travel", plus],
      ["Photo", ground + "taikoo-place-padel-club"],
    ],
  },
  {
    id: "mw",
    slug: "ma-wan",
    name: "Ma Wan Sports",
    area: "Ma Wan",
    region: "New Territories",
    aliases:
      "Noah’s Ark Noahs Ark Noah’s Stadium Marwan 馬灣 挪亞方舟 Park Island",
    address: "Noah’s Ark, 33 Pak Yan Road, Ma Wan",
    type: "Outdoor",
    size: "3 doubles courts",
    access: "No membership required",
    price: 100,
    priceNote: "Opening offer · check your date",
    rate: "Noah’s Ark advertises an opening offer of HK$100 per court per hour on weekdays from 08:00 to 18:00. It lists HK$200 per court per hour from 18:00 to 22:00 on weekdays and all day on weekends and public holidays. Check your date in Playbypoint to see whether the offer still applies.",
    hours: "08:00–22:00",
    travel:
      "On Ma Wan, head to Noah’s Stadium under the Tsing Ma Bridge. From Tsing Yi MTR exit C take NR330 to Beach Commercial Complex and follow signs to Noah’s Ark. From Central Pier 2 take the ferry to Park Island and allow time to walk.",
    book: "No theme park ticket needed. You don’t need a paid club membership. You may need to create a Playbypoint account. Choose padel in the Playbypoint app and show your booking confirmation in the app on arrival. Check that you selected one of the three padel courts. The other two are for pickleball.",
    extra:
      "The bridge casts shade but the courts are outdoors. There are showers and spectator seats. Coming alone? Check Programs for an Americano, where you rotate partners. The offer lists racket hire at HK$50 per racket per session and three balls for HK$55.",
    phone: "56332046",
    policy:
      "The offer requires at least 48 hours’ notice to avoid the full court charge. Check the app for weather closures and ask the club about rain credits.",
    url: "https://mawansports.playbypoint.com/",
    sources: [
      [
        "Transport",
        "https://www.discoverhongkong.com/eng/place-to-go/travel.guide-ma-wan.html",
      ],
      [
        "Opening offer & terms",
        "https://www.noahsark.com.hk/eng/images/padelfun_poster.jpg",
      ],
      [
        "Sports hours",
        "https://padelworldmap.com/hong-kong/ma-wan/ma-wan-sports-noahs-ark-hong-kong-padel-club/",
      ],
      ["Photo", ground + "ma-wan-sports-noahs-ark"],
    ],
  },
  {
    id: "sk",
    slug: "sai-kung",
    name: "PADEL+ Sai Kung",
    area: "Sai Kung",
    region: "New Territories",
    aliases: "西貢",
    address: "4A Wang Kong Tsuen, Sai Kung",
    type: "Outdoor",
    size: "4 doubles courts",
    price: 480,
    minutes: 90,
    access: "Member must book",
    hours: "08:00–23:00",
    rate: "The club bills in 90-minute slots.",
    travel:
      "Take minibus 1 from Choi Hung, 1A from Diamond Hill or 101M from Hang Hau. Bus 99 runs from Wu Kai Sha. Parking is free on site.",
    book: "Use the Sai Kung Playbypoint website. Explorer membership costs HK$500 a year. Explorer and Club Pass members can reserve seven days ahead. Visiting once? Call about joining a class or a member’s game.",
    extra:
      "Four open-air courts, showers, café, cold plunge and racket shop. Padel Discovery covers the serve, grip and walls.",
    phone: "96662747",
    policy,
    url: "https://padelplus.playbypoint.com/",
    sources: [
      ["Club rates & travel", plus],
      ["Access & photo", ground + "padel-sai-kung"],
    ],
  },
  {
    id: "pm",
    slug: "airside",
    name: "Pick & Match AIRSIDE",
    area: "Kai Tak",
    region: "Kowloon",
    aliases: "啟德 airside",
    address: "Shop L601–701, 6–7/F, AIRSIDE, 2 Concorde Road, Kai Tak",
    type: "Indoor",
    size: "Size unconfirmed",
    price: 680,
    access: "Member must book",
    hours: "08:00–00:00",
    rate: "The rate rises to HK$780 per court per hour from 17:00 on weekdays, on weekends and on public holidays. The cheaper pickleball rate is for a different sport.",
    travel:
      "From Kai Tak MTR follow signs to AIRSIDE. Take the lift to level 6.",
    book: "Choose Book Now on the AIRSIDE website. Padel bookings use Platinum or Black Elite member credits. Check your tier before topping up.",
    extra:
      "The courts are inside the shopping centre. Ask the venue about playing dimensions and overhead clearance if you plan to practise lobs.",
    policy:
      "Notify the venue at least 48 hours ahead to request a change or cancellation. The venue decides refunds. Late cancellations and no-shows receive no refund.",
    url: "https://www.pickandmatch.hk/venue-airside",
    sources: [
      ["Booking terms", "https://www.pickandmatch.hk/terms"],
      ["Access & photo", ground + "pick-match-airside"],
    ],
  },
  {
    id: "db",
    slug: "discovery-bay",
    name: "Discovery Bay Recreation Club",
    area: "Discovery Bay",
    region: "Islands",
    aliases: "DBRC 愉景灣 Lantau",
    address: "Discovery Bay Recreation Club, Discovery Bay, Lantau Island",
    type: "Outdoor",
    size: "Doubles court",
    price: 200,
    access: "Member must book",
    hours: "07:00–22:00",
    rate: "The weekday rate rises at 17:00 to HK$240 per court per hour. Weekends and public holidays cost HK$280 per court per hour.",
    travel:
      "From the Discovery Bay ferry pier head to DBRC near Discovery Bay Plaza. Check the club name on your directions as Club Siena has a separate reception.",
    book: "Call reception with your membership number up to two days ahead. The member booking must play. An adult member must accompany guests. The usual guest fee is HK$70 per day. Pay before playing. No app needed.",
    extra:
      "The last one-hour slot starts at 21:00. If the surface may be wet, call reception 30 minutes before your slot.",
    phone: "29877381",
    policy:
      "Give 24 hours’ notice for advance bookings or two hours for a same-day booking. Late cancellations can cost the full session fee.",
    url: "https://www.dbrc.hk/en/sport.html",
    sources: [
      [
        "DBRC fees & terms",
        "https://www.dbrc.hk/pdf-forms-a1922fc041f36ff95934d62640064014.pdf",
      ],
      [
        "DBRC membership",
        "https://www.dbrc.hk/page_text-file-5d56760e4b78439ca0dd4b99b1a0ad7b.pdf",
      ],
      [
        "Photo · UNIPADEL",
        "https://www.gzunipadel.com/projects/padel-courts-in-discovery-bay-recreation-club-hongkong",
      ],
    ],
  },
];
