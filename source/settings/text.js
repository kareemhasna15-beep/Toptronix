/* All page text in one place, so it can be translated later.
   Rules for this file: say what a thing is or does, with a number or a name in it. No slogans, no praise, no filler.
   {products}, {sheets} and {articles} are filled in from the product data. */
export default {
  home: {
    h1: "Motor oil and lubricants made in Germany",
    about: ["TOPRONIX is a lubricant brand. XTRON is its product series: engine oils, gear and transmission fluids, hydraulic and agricultural oils, brake fluid, coolant, additives and care products.", "The products are blended and filled in Germany. The range has {products} products with {articles} article numbers."],
    pack: ["All XTRON packs are grey, from the 100 ml spray to the 200 litre drum. The label shows the name, the oil type and the specifications the oil is made for.", "The hologram on the label shows that the pack is an original."],
    specs: "Every carmaker sets its own oil specifications. Choose yours to see the TOPRONIX oils that are made for it.",
    finder: "Look in your owner's manual for the oil specification and enter it here. You get every TOPRONIX product that lists it.",
    digital: ["{products} products from 0W-8 hybrid oil to HLP 220 hydraulic oil. Search by name, article number or specification, filter by viscosity and pack size, and open the data sheet."],
    questions: ["How do I find the right oil for my vehicle?", "What do the numbers in 5W-40 mean?", "What is the difference between mineral, semi-synthetic and fully synthetic oil?", "Can I mix different oils?"],
    world: ["Our partners", "TOPRONIX is sold through importers and distributors. See who supplies your country."],
    worldEmpty: ["Our partners", "We are looking for importers and distributors who store and deliver the range in their own country."],
    partner: ["Become a sales partner", "You supply workshops, fleets or shops? Tell us your country and what you sell today."],
  },
  motorOil: {
    intro: "TOPRONIX blends and fills its motor oil in Germany. The XTRON series has {engine} engine oils from 0W-8 to 20W-50 for cars, hybrids, trucks, motorcycles and boats.",
    which: ["Look in the owner's manual for two things: the SAE grade, for example 5W-30, and the specification of the carmaker, for example VW 504 00 or MB 229.51. The specification decides. Two oils can both be 5W-30 and still be made for different engines.", "Every TOPRONIX product page lists the specifications, the lab values and the pack sizes. Enter your specification in the Oil Finder and you see the oils that list it."],
  },
  germanOil: {
    intro: "Engine, gear, transmission, hydraulic and agricultural oils from TOPRONIX are blended and filled in Germany. {products} products, from the 1 litre bottle to the 200 litre drum.",
    buy: "TOPRONIX is sold through importers, wholesalers and workshop suppliers. Ask us who supplies your country, or become the partner for it.",
  },
  finder: {
    intro: "Look in your owner's manual for the oil specification, for example MB 229.51 or VW 504 00. The Oil Finder shows every TOPRONIX product that lists it.",
    warning: "Check the specification in your owner's manual before you buy.",
  },
  company: {
    about: ["TOPRONIX is a lubricant brand for workshops, fleets, shops and industry. Its product series is called XTRON.", "Every product is blended and filled in Germany, from base oils and additive packages, and checked before it is packed."],
    range: "{products} products in 14 groups: engine oils for cars, hybrids, trucks, motorcycles and boats, gear and transmission fluids, hydraulic and agricultural oils, brake fluid, coolant, additives and care products.",
    packs: "Most oils come in six sizes: 1, 4, 5, 20, 60 and 200 litres. Additives and care products come in 100 ml to 1 litre. Every size has its own article number.",
    specs: "Each product lists the specifications it is made for: those of the carmakers, such as MB 229.51 or VW 504 00, and the standards API, ACEA, ILSAC and JASO.",
  },
  quality: {
    intro: "TOPRONIX products are made in Germany from base oils and additive packages. For {sheets} products we publish a data sheet with typical values and the test method for each value.",
    read: [["Viscosity at 40 °C and 100 °C", "How thick the oil is when cool and when hot. The value at 100 °C decides the second number of the SAE grade, such as the 40 in 5W-40."], ["Viscosity index", "How little the viscosity changes between cold and hot. A higher number means a smaller change."], ["Pour point", "The lowest temperature at which the oil still flows."], ["Flash point", "The temperature at which oil vapour can ignite. Important for storage and transport."], ["TBN (total base number)", "How much acid from combustion the oil can neutralise before it has to be changed."], ["Density", "Weight per volume. Needed to work out transport weights."]],
  },
  partner: {
    intro: "We are looking for importers, wholesalers and workshop suppliers. This is what you get to work with.",
    facts: [["Origin", "Blended and filled in Germany. “Made in Germany” is on every label."], ["Range", "{products} products in 14 groups, from 0W-8 hybrid oil to HLP 220 hydraulic oil."], ["Specifications", "Mercedes-Benz, BMW, Volkswagen, Porsche, Ford, GM, Renault, PSA, MAN, Volvo and others, listed product by product."], ["Documents", "{sheets} data sheets and a 72-page catalog as PDF."]],
    form: "Tell us who you are and what you sell today.",
  },
  partners: {
    text: ["These partners import, store and deliver TOPRONIX in their own market.", "Your country is not on the list? Send us an application."],
    textEmpty: ["We are looking for importers and distributors who store and deliver the range in their own country."],
  },
  contact: "For a question about an oil, please name the product and the vehicle or machine. The article number is on every product page.",
  media: "The catalog and {sheets} data sheets as PDF. No login needed.",
  faq: [
    ["About TOPRONIX", [
      ["What is TOPRONIX XTRON?", "TOPRONIX is the brand, XTRON is the product series. It covers oils, fluids, additives and care products for cars, trucks, motorcycles, boats, farm machines and industry."],
      ["Where are the products made?", "They are blended and filled in Germany."],
      ["Why are all packs grey?", "Grey is the colour of the XTRON series. The name on the label tells the products apart."]]],
    ["Which oil is right", [
      ["How do I find the right oil for my vehicle?", "Look in the owner's manual for the oil specification, for example VW 504 00 or MB 229.51, and the SAE grade, for example 5W-30. Enter the specification in the Oil Finder. The product must list exactly that specification."],
      ["Is the SAE grade enough to choose an oil?", "No. Two oils can both be 5W-30 and still be made for different engines. The specification of the carmaker decides."],
      ["What does “Recommended use” mean?", "It lists the makers and specifications a product is recommended for. It is not an approval document issued by the vehicle maker."],
      ["Can I use a thinner oil to save fuel?", "Only if your owner's manual allows that grade. An oil that is too thin can damage an engine that was not built for it."]]],
    ["Engine oil basics", [
      ["What do the numbers in 5W-40 mean?", "The number before the W stands for cold starts: the lower it is, the faster the oil flows in the cold. The number after it stands for the viscosity of the hot engine oil."],
      ["What is the difference between mineral, semi-synthetic and fully synthetic oil?", "The base oil. Mineral oil is refined from crude oil. Fully synthetic oil has a more even molecular structure, stays stable over a wider temperature range and ages more slowly. Semi-synthetic oil is a mixture of both."],
      ["What do API and ACEA mean?", "They are test standards for oils. API comes from the USA, ACEA from the European carmakers. ACEA A and B are for cars, C for cars with exhaust after-treatment such as a particulate filter, E for trucks."],
      ["Do hybrid cars need a special oil?", "Hybrid engines start cold more often. They need thin oils that reach every part quickly. The hybrid group has seven grades from 0W-8 to 5W-30."]]],
    ["Use in the workshop", [
      ["Can I mix different oils?", "Engine oils can usually be mixed in an emergency, but the mixture has only the performance of the weaker oil. Change to the right oil as soon as possible. Never mix transmission fluids, brake fluids or coolants of different types."],
      ["How often do I have to change the oil?", "Follow the interval in the owner's manual. Short trips, dust and heavy loads shorten it."],
      ["Which coolant do I need?", "The type decides, not the colour. Compare the specification in the manual, for example VW TL 774-J, with the product page."],
      ["DOT 3 or DOT 4: does it matter?", "Yes. Use the DOT class that is printed on the lid of the brake fluid reservoir or written in the manual."]]],
    ["Storage and environment", [
      ["How should I store oil?", "Closed, dry, frost-free and out of the sun. Close opened packs tightly, because oil and brake fluid take up moisture."],
      ["What do I do with used oil?", "Take it to a collection point or a workshop. Used oil must never go into the ground, the drain or household waste."]]],
    ["Ordering and documents", [
      ["Which pack sizes are there?", "Most oils come in 1, 4, 5, 20, 60 and 200 litres. Additives and care products come from 100 ml to 1 litre. Every product page lists its sizes with article numbers."],
      ["Where do I find the data sheets?", "On the product page, or all together in the Media Center."],
      ["How do I become a sales partner?", "Fill in the form on the Partner page. Tell us your country and what you sell today."],
      ["I have a technical question. Who can help?", "Write to us through the contact form and name the product and the vehicle or machine."]]],
  ],
};
