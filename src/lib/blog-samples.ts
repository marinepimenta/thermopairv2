import type { BlogPost } from "./blog";

/**
 * PLACEHOLDER CONTENT.
 *
 * Shown only while WORDPRESS_API_URL is not set, so the blog pages can be
 * designed and reviewed before the WordPress site exists. Titles come from
 * the blog plan; the bodies are short generic drafts with no prices,
 * guarantees or claims about Thermopair. Every page that renders one of these
 * shows a "Sample post" notice. Replace with real posts in WordPress.
 */

const p = (text: string) => `<p>${text}</p>`;
const h2 = (text: string) => `<h2>${text}</h2>`;
const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

export const SAMPLE_POSTS: BlogPost[] = [
  {
    slug: "furnace-wont-turn-on",
    title: "Furnace Won't Turn On? 7 Things to Check Before You Call",
    excerpt:
      "A furnace that won't start is often something simple: a thermostat setting, a tripped switch or a clogged filter. Here is what you can safely check first.",
    date: "2026-12-01T12:00:00Z",
    modified: "2026-12-01T12:00:00Z",
    categorySlugs: ["heating"],
    image: { src: "/sites/blivecleaning-com-9414df84/root-8a5edab2/images/hvac/technician-diagnostics.jpg", alt: "Technician running diagnostics on a heating system" },
    html: [
      p("When the house is getting cold and the furnace stays quiet, it is easy to assume the worst. Many no-heat calls turn out to have a simple cause you can check in a few minutes, without tools."),
      h2("1. Check the thermostat"),
      p("Make sure it is set to Heat, the set temperature is above the room temperature, and the screen is on. If it runs on batteries, replace them."),
      h2("2. Look at the furnace switch and breaker"),
      p("Most furnaces have a light-style switch on or near the unit. Make sure it is on, and check that the breaker in your panel has not tripped."),
      h2("3. Replace a dirty filter"),
      p("A clogged filter can make the furnace overheat and shut itself off. If you cannot see light through it, change it."),
      h2("When to call a pro"),
      ul([
        "You smell gas. Leave the house and call your gas utility first.",
        "The furnace starts and stops over and over.",
        "You hear banging, grinding or squealing.",
        "You checked everything above and there is still no heat.",
      ]),
    ].join(""),
  },
  {
    slug: "heat-pump-vs-furnace",
    title: "Heat Pump vs. Furnace: Which Is Right for Your Home?",
    excerpt:
      "Both keep you warm, but they work very differently. A plain comparison of how each one heats, what it needs and where it makes sense.",
    date: "2026-11-24T12:00:00Z",
    modified: "2026-11-24T12:00:00Z",
    categorySlugs: ["buying-guides", "heating"],
    image: { src: "/thermopair/work/mini-split-condenser.jpg", alt: "Outdoor heat pump condenser installed beside a home" },
    html: [
      p("A furnace makes heat by burning fuel or running electric elements. A heat pump moves heat from the outside air into your home, and runs in reverse to cool in summer."),
      h2("How they compare"),
      ul([
        "A heat pump heats and cools with one system; a furnace needs a separate air conditioner for summer.",
        "A furnace delivers very hot air quickly; a heat pump delivers steadier, milder heat.",
        "Many homes pair the two, letting the heat pump do most of the work and the furnace cover the coldest days.",
      ]),
      h2("What to ask before you decide"),
      p("Ask about your current ductwork, your electrical panel, the fuel you use today and any rebate programs you may qualify for. A good contractor will explain the trade-offs for your house rather than push one answer."),
    ].join(""),
  },
  {
    slug: "winter-hvac-maintenance-checklist",
    title: "Winter HVAC Maintenance Checklist for Homeowners",
    excerpt:
      "A short list of things to check before and during the heating season, so small issues do not turn into a cold night.",
    date: "2026-11-17T12:00:00Z",
    modified: "2026-11-17T12:00:00Z",
    categorySlugs: ["maintenance-tips"],
    image: { src: "/sites/blivecleaning-com-9414df84/root-8a5edab2/images/hvac/technician-ceiling-install.jpg", alt: "Technician servicing an indoor HVAC unit" },
    html: [
      p("A few minutes of checking at the start of winter can save you an emergency call later. Here is a simple list you can work through."),
      ul([
        "Change or clean the air filter.",
        "Clear snow and ice away from outdoor units and vents.",
        "Keep supply and return vents free of furniture and rugs.",
        "Test your carbon monoxide detectors.",
        "Run the heat for a full cycle and listen for unusual noises.",
      ]),
      h2("When to call a pro"),
      p("Schedule a professional tune-up if your system has not been serviced in the last year, or if you notice uneven heat, short cycling or a burning smell that lasts more than a few minutes."),
    ].join(""),
  },
  {
    slug: "how-often-change-hvac-filter",
    title: "How Often Should You Change Your HVAC Filter?",
    excerpt:
      "The honest answer depends on your filter, your home and who lives in it. Here is how to tell when yours needs changing.",
    date: "2026-11-10T12:00:00Z",
    modified: "2026-11-10T12:00:00Z",
    categorySlugs: ["maintenance-tips"],
    html: [
      p("The filter protects your system and your indoor air. When it clogs, the system works harder and the air gets dustier."),
      h2("A simple rule of thumb"),
      ul([
        "Thin 1-inch filters: check every month.",
        "Thicker media filters: check every few months.",
        "Pets, allergies or renovation dust: check more often.",
      ]),
      p("Hold the filter up to a light. If you cannot see light through it, replace it, whatever the calendar says."),
    ].join(""),
  },
  {
    slug: "heat-pump-blowing-cold-air",
    title: "Why Is My Heat Pump Blowing Cold Air?",
    excerpt:
      "Sometimes it is normal, sometimes it is a problem. How to tell the difference and what to check first.",
    date: "2026-11-03T12:00:00Z",
    modified: "2026-11-03T12:00:00Z",
    categorySlugs: ["heating"],
    image: { src: "/thermopair/work/rooftop-mini-splits-rtu.jpg", alt: "Heat pump condensers on a rooftop" },
    html: [
      p("Heat pump air feels cooler to the hand than furnace air, even when it is heating properly. But air that is truly cold for a long time usually means something is off."),
      h2("Normal reasons"),
      ul([
        "The unit is in a defrost cycle, which can last several minutes on a cold day.",
        "The air is warm but not hot, which is how heat pumps are designed to work.",
      ]),
      h2("Things to check"),
      ul([
        "The thermostat is set to Heat, not Cool or Fan.",
        "The outdoor unit is not buried in snow or ice.",
        "The filter is clean.",
      ]),
      h2("When to call a pro"),
      p("If the air stays cold after a defrost cycle, or the outdoor unit is covered in ice that does not clear, have a technician take a look."),
    ].join(""),
  },
  {
    slug: "replace-ac-or-repair",
    title: "Signs It's Time to Replace Your AC (Not Just Repair It)",
    excerpt:
      "Repairs make sense for a while. Here are the signs that point toward replacement instead.",
    date: "2026-10-27T12:00:00Z",
    modified: "2026-10-27T12:00:00Z",
    categorySlugs: ["buying-guides", "cooling"],
    image: { src: "/thermopair/work/condensing-units-restaurant.jpg", alt: "Air conditioning condensing units behind a building" },
    html: [
      p("No air conditioner lasts forever. The question is when another repair stops being worth it."),
      ul([
        "Repairs are getting more frequent.",
        "Some rooms never get comfortable.",
        "Your energy bills keep climbing for no other reason.",
        "The system is old and uses a refrigerant that is being phased out.",
      ]),
      p("Ask for a written diagnosis and a repair price before deciding, so you can compare it with the cost of a new system."),
    ].join(""),
  },
  {
    slug: "what-happens-hvac-tune-up",
    title: "What Happens During an HVAC Tune-Up?",
    excerpt:
      "What a technician checks during a maintenance visit, and why it matters for comfort and reliability.",
    date: "2026-10-20T12:00:00Z",
    modified: "2026-10-20T12:00:00Z",
    categorySlugs: ["maintenance-tips"],
    image: { src: "/sites/blivecleaning-com-9414df84/root-8a5edab2/images/hvac/technician-split-install.jpg", alt: "Technician working on an indoor mini split unit" },
    html: [
      p("A tune-up is a scheduled check of your heating or cooling system while it is still working, so problems are caught early."),
      h2("What usually gets checked"),
      ul([
        "Electrical connections and controls.",
        "Airflow, filters and blower.",
        "Refrigerant-side readings on cooling equipment.",
        "Burners and safety controls on heating equipment.",
        "Drain lines and condensate.",
      ]),
      p("At the end you should get a plain summary of what was found and anything that needs attention."),
    ].join(""),
  },
  {
    slug: "lower-energy-bill-thermostat",
    title: "How to Lower Your Energy Bill With Your Thermostat",
    excerpt:
      "Small changes to how you set the thermostat can add up over a season. A few habits that work.",
    date: "2026-10-13T12:00:00Z",
    modified: "2026-10-13T12:00:00Z",
    categorySlugs: ["cooling"],
    html: [
      p("Your thermostat decides how hard your system works. A few habits can make a noticeable difference without making the house uncomfortable."),
      ul([
        "Use a schedule so the system eases off while you sleep or are away.",
        "Avoid big swings: setting it much higher or lower does not heat or cool faster.",
        "Keep the thermostat away from sunny windows, lamps and drafts.",
        "Consider a smart thermostat if your schedule changes often.",
      ]),
    ].join(""),
  },
].map((post) => ({ ...post, sample: true }));
