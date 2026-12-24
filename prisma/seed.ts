import { PrismaClient, Role } from "@prisma/client"
import bcrypt from "bcryptjs"
import slugify from "slugify"

const prisma = new PrismaClient()

type CityPricing = {
  name: string
  price: string
  deliveryTime: string
}

const specialCities: CityPricing[] = [
  { name: "Settat", price: "13 DH", deliveryTime: "24h max" },
  { name: "Berrechid", price: "13 DH", deliveryTime: "24h max" },
  { name: "Ben Ahmed", price: "18 DH", deliveryTime: "24-48h" },
  { name: "Sidi Hajjaj", price: "18 DH", deliveryTime: "24-48h" },
  { name: "Ras El Aïn", price: "18 DH", deliveryTime: "24-48h" },
  { name: "Kisser", price: "18 DH", deliveryTime: "24-48h" },
  { name: "Beni Khlouk", price: "18 DH", deliveryTime: "24-48h" },
  { name: "El Brouj", price: "18 DH", deliveryTime: "24-48h" },
  { name: "Oulad Saïd", price: "18 DH", deliveryTime: "24-48h" },
  { name: "Sidi El Aïdi", price: "18 DH", deliveryTime: "24-48h" },
]

const otherCitiesRaw = [
  "Casablanca", "Fes", "Sale", "Marrakesh", "El Jadida", "Tangier", "Rabat", "Meknes", "Oujda", "Kenitra", "Agadir",
  "Tetouan", "Safi", "Temara", "Inzegan", "Mohammedia", "Laayoune", "Khouribga", "Beni Mellal", "Jdida", "Taza",
  "Ait Melloul", "Nador", "Ksar El Kbir", "Larache", "Khemisset", "Guelmim", "Berrechid", "Wad Zam", "Fkih Ben Saleh",
  "Taourirt", "Berkane", "Sidi Slimane", "Errachidia", "Sidi Kacem", "Khenifra", "Tifelt", "Essaouira", "Taroudant",
  "El Kelaa des Sraghna", "Oulad Teima", "Youssoufia", "Sefrou", "Ben Guerir", "Tan-Tan", "Ouazzane", "Guercif",
  "Dakhla", "Hoceima", "Fnideq", "Ouarzazate", "Tiznit", "Suq Sebt Oulad Nama", "Azrou", "Lahraouyine", "Ben Slimane",
  "Midelt", "Jerada", "Skhirat", "Souk Larbaa", "Ain Harrouda", "Boujad", "Kasbat Tadla", "Sidi Bennour", "Martil",
  "Lqliaa", "Cape Bojador", "Azemmour", "M'diq", "Tinghir", "Al Aaroui", "Chefchaouen", "M'Rirt", "Zagora",
  "El Aioun Sidi Mellouk", "Lamkansa", "Smara", "Taounate", "Bin Anşār", "Sidi Yahya El Gharb", "Zaio", "Amalou Ighriben",
  "Asilah", "Azilal", "Mechra Bel Ksiri", "El Hajeb", "Bouznika", "Imzouren", "Tahla", "BouiZazarene Ihaddadene",
  "Ain El Aouda", "Bouarfa", "Arfoud", "Demnate", "Sidi Slimane Echcharraa", "Zaouiat Cheikh", "Ain Taoujdate",
  "Echemmaia", "Aourir", "Sabaa Aiyoun", "Oulad Ayad", "Ben Ahmed", "Tabounte", "Jorf El Melha", "Missour", "Laattaouia",
  "Er-Rich", "Segangan", "Rissani", "Sidi Taibi", "Sidi Ifni", "Ait Ourir", "Ahfir", "El Ksiba", "El Gara", "Drarga",
  "Imintanoute", "Goulmima", "Karia Ba Mohamed", "Mehdya", "El Borouj", "Bouhdila", "Chichaoua", "Bni Bouayach",
  "Oulad Berhil", "Jmaat Shaim", "Bir Jdid", "Tata", "Boujniba", "Temsia", "Mediouna", "Kalaat M'Gouna", "Sebt Gzoula",
  "Outat El Haj", "Imouzzer Kandar", "Ain Bni Mathar", "Bouskoura", "Agourai", "Midar", "Lalla Mimouna", "Ribat El Kheir",
  "Moulay Driss Zerhoun", "Figuig", "Boumia", "Tamallalt", "Nouaceur", "Rommani", "Jorf", "Ifran", "Bouizakarn",
  "Oulad Mbarek", "Afourar", "Zmamra", "Ait Ishaq", "Tit Mellil", "Assa", "Bhalil", "Targuist", "Beni Yakhlef",
  "El Menzel", "Aguelmous", "Sid L'Mokhtar", "Boumalne Dades", "Farkhana", "Oulad Abbou", "Amizmiz", "Boulanouare",
  "Ben Taieb", "Ouled Frej", "Driouch", "Deroua", "Hattane", "El Marsa", "Tamanar", "Ait Iaaza", "Sidi Allal El Bahraoui",
  "Dar Ould Zidouh", "Sid Zouine", "Boudnib", "Foum Zguid", "Tissa", "Jaadar", "Oulmes", "Bouknadel", "Harhoura",
  "El Guerdan", "Selouane", "Maaziz", "Oulad M'Rah", "Loudaya", "Massa", "Aklim", "Ouaouizert", "Bni Drar", "El Kbab",
  "Oued Amlil", "Sidi Rahel Chatai", "Guigou", "Agdz", "Khnichet", "Karia", "Sidi Ahmed", "Zag", "Oulad Yaich", "Tinjdad",
  "Ouad Laou", "Tighassaline", "Tounfit", "Bni Tadjite", "Bouanane", "Oulad Hriz Sahel", "Talsint", "Taghjijt", "Boulemane",
  "Zirara", "Taouima", "Tahannaout", "Bradia", "Moulay Abdallah", "Sidi Rahal", "Tameslouht", "Aghbala", "El Ouatia",
  "Tendrara", "Taznakht", "Fam El Hisn", "Akka", "Dar Gueddari", "Itzer", "Taliouine", "Oualidia", "Aoulouz",
  "Moulay Bousselham", "Tarfaya", "Ghafsai", "Foum Jamaa", "Ain Leuh", "Moulay Bouazza", "Kariat Arkmane", "Kehf Nsour",
  "Sidi Bou Othmane", "Oulad Tayeb", "Had Kourt", "Bab Berrad", "Loulad", "Zaida", "Tafrawt", "Khemis Sahel", "Ait Baha",
  "Biougra", "Dar Bni Karrich", "El Hanchane", "Sidi Jaber", "Irherm", "Debdou", "Ras Kebdana", "Laaounate", "Hadj Kaddour",
  "Skhour Rhamna", "Bzou", "Ain Cheggag", "Bouderbala", "Sidi Smail", "Oulad Zbair", "Bni Chiker", "Lakhsas", "Talmest",
  "Aknoul", "Tiztoutine", "Bab Taza", "Imouzzer Marmoucha", "Gourrama", "Ajdir", "Mhaya", "Oulad Ghadbane", "Zrarda",
  "Zoumi", "Ain Karma", "Thar Essouk", "Lagouira", "Ras El Ain", "Sidi Ali Ben Hamdouche", "Sebt Jahjouh", "Tiddas",
  "Zaouiat Bougrin", "Tafersit", "Touissit", "Saidia", "Lalla Takerkoust", "Skhinate", "Moulay Brahim", "Soualem",
  "Gueznaia", "Moulay Yacoub", "Sidi Allal Tazi", "Laakarta", "Alnif", "Dar El Kebdani", "Jebha", "Ain Erreggada",
  "Sidi Addi", "Skoura", "Smimou", "Ain Jemaa", "Timahdite", "Ait Daoud", "Souk El Had", "Had Bouhssoussen", "Oulad Said",
  "Arbaoua", "Ain Dorij", "Madagh", "Tighza", "Matmata", "Kerouna", "Kassita", "Bni Hadifa", "Oued El Heimar", "Kerrouchen",
  "Tainaste", "Guisser", "Sidi Boubker", "Tamassint", "Assahrij", "Aghbalou Nssardane", "Tizi Ouasli", "Moqrisset",
  "Sebt Lamaarif", "Issaguen", "Bouguedra", "Brikcha", "Ighoud", "Ajdir, Taza", "Oulad Amrane", "Kettara", "Aoufous",
  "Tafetachte", "Naima", "Tnin Sidi Lyamani", "Karia", "N'Zalat Bni Amar", "Ahrara", "Sidi Abdallah Ghiat", "Sidi Bouzid", "Ounagha",
]

const specialCityNames = new Set(specialCities.map((city) => city.name))
const uniqueOtherCities = [...new Set(otherCitiesRaw)].filter((name) => !specialCityNames.has(name))
const cities: CityPricing[] = [
  ...specialCities,
  ...uniqueOtherCities.map((name) => ({ name, price: "35 DH", deliveryTime: "24-72h" })),
]

const codeCounts = new Map<string, number>()
const citiesWithCodes = cities.map((city, index) => {
  const baseCode = slugify(city.name, { strict: true }).replace(/-/g, "").toUpperCase() || `CITY${index + 1}`
  const occurrence = (codeCounts.get(baseCode) ?? 0) + 1
  codeCounts.set(baseCode, occurrence)

  return { ...city, code: occurrence === 1 ? baseCode : `${baseCode}-${occurrence}` }
})

async function main() {
  for (const city of citiesWithCodes) {
    await prisma.city.upsert({
      where: { name: city.name },
      update: {
        code: city.code,
        price: city.price,
        deliveryTime: city.deliveryTime,
        isActive: true,
      },
      create: {
        ...city,
        isActive: true,
      },
    })
  }

  const password = await bcrypt.hash("Admin@123", 12)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@jabrane-delivery.com" },
    update: { name: "Jabrane Admin", password, role: Role.ADMIN },
    create: {
      name: "Jabrane Admin",
      email: "admin@jabrane-delivery.com",
      password,
      role: Role.ADMIN,
    },
  })

  await prisma.admin.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: { userId: adminUser.id },
  })

  console.log(`Seeded ${citiesWithCodes.length} cities and admin ${adminUser.email}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })