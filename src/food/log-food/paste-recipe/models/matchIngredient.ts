import {
  aliasesOf,
  englishDetailOf,
  englishNameOf,
  searchCommonFoods,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import {
  amountOf,
  startingMeasure,
  type Measure,
} from '@/domain/food/models/measure';
import { keyWords, wordsOf } from '@/domain/food/models/foodQuery';
import { knownDensity, Volumes, VolumeUnit } from '@/domain/food/models/volume';
import { WeightUnit } from '@/domain/food/models/weight';
import type { Portion, SearchResult } from '@/domain/food/sources/searchResult';
import {
  LineProblem,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import type { SavedMealItem } from '@/domain/saved-meals/models/savedMeals';
import { gramsOf } from '@/domain/food/models/servings';
import type { Units } from '@shared/utils/units';
import {
  IngredientSize,
  IngredientUnit,
  Words,
  type IngredientLine,
} from './ingredientLine';

class Matching {
  static readonly COOKED = /\b(cooked|boiled|cocid[oa]s?|cozid[oa]s?)\b/i;

  static readonly CANDIDATES = 25;

  // Recipe words the list files under another name. Kept here so food search isn't changed.
  static readonly RENAMED: [RegExp, string][] = [
    [/^(?:sweetened )?coconut flakes$/i, 'shredded coconut'],
    [/^(?:golden|seedless) raisins$/i, 'raisins'],
    [
      /^(?:sprouted |roasted |salted |raw )*(?:pepitas|pumpkin seeds)$/i,
      'pumpkin seeds',
    ],
    [/^hemp hearts$/i, 'hemp seeds'],
    [
      /^(?:dry |short )*(?:linguini|bowtie|pappardelle|orzo|alphabet|elbow|pastina|rigatoni|farfalle)(?: pasta)?$/i,
      'pasta',
    ],
    [
      /^(?:sweet |ripe |crisp |firm |tart |baking )*(?:honeycrisp|granny smith|pink lady|cosmic crisp|gala|fuji|envy)(?: apples?)?$/i,
      'apple',
    ],
    [/^(?:firm |crisp |tart |baking |firm-ripe )+(apples?|pears?)$/i, '$1'],
    [/^bosc pears?$/i, 'pear'],
    [/^(?:craisins|dried sweetened cranberries)$/i, 'dried cranberries'],
    [/^corn starch$/i, 'cornstarch'],
    [/^all spice$/i, 'allspice'],
    [
      /^(?:dry |uncooked )*(?:arborio|risotto|calrose|carnaroli|(?:(?:long|short|medium)[- ]grain )(?:(?:enriched|white) )*)(?: ?rice)?$/i,
      'white rice',
    ],
    [/^(?:(?:long|short|medium)[- ]grain |white )+rice$/i, 'white rice'],
    [/^bbq sauce$/i, 'barbecue sauce'],
    [/^egg nog$/i, 'eggnog'],
    [/^(?:quick|quick cooking|rolled) (?:oats|oatmeal)$/i, 'oats'],
    [/^(?:(?:sweet|yellow|vidalia|white|purple) )+onions?$/i, 'onions'],
    [
      /^(?:spicy |whole grain |brown |country |dijon )+mustard$|^dijon$/i,
      'mustard',
    ],
    [/^(?:green |basil )?pesto$/i, 'pesto sauce'],
    [
      /^(?:rice wine|white rice|unseasoned japanese rice|japanese rice) vinegar$/i,
      'vinegar',
    ],
    [/^white distilled vinegar$/i, 'vinegar distilled'],
    [/^(?:ground )?cardamom powder$/i, 'spices cardamom'],
    [/^saffron(?: (?:strands|threads))?$/i, 'spices saffron'],
    [
      /^(?:rainbow |chocolate |christmas |holiday |halloween |festive |colored |nonpareil )*(?:sprinkles|jimmies)$/i,
      'candy sprinkles',
    ],
    [/^(?:coarse |white )*(?:sparkling|sanding|decorating) sugar$/i, 'sugar'],
    [
      /^(?:ice|iced|ice[- ]cold|luke ?warm|filtered|pasta|reserved pasta)(?: cold)? water$/i,
      'water',
    ],
    [
      /^(?:oreos?(?: cookies)?(?: with filling)?|(?:regular|classic) oreo cookies)$/i,
      'cookie chocolate sandwich',
    ],
    [/^ritz crackers$/i, 'crackers butter plain'],
    [/^(?:kraft )?(?:caramel bits|caramels)$/i, 'candy caramel'],
    [
      /^(?:crushed )?(?:peppermint )?candy canes?$|^peppermint candies$/i,
      'candy hard',
    ],
    [
      /^(?:mini |tiny |salted |square |waffle )*pretzel(?: twists|s)$/i,
      'pretzels',
    ],
    [/^milk chocolate (?:chips|bar)$/i, 'milk chocolate'],
    [/^dark chocolate (?:chunks|squares)$/i, 'dark chocolate candy'],
    [
      /^(?:bittersweet|semi-?sweet) chocolate (?:baking squares|chips)$/i,
      'chocolate chips',
    ],
    [/^marshmallow cr[eè]me$/i, 'topping marshmallow'],
    [/^(?:mini|miniature) (?:white )?marshmallows$/i, 'candy marshmallow'],
    [/^(?:fire[- ]roasted )+(?:diced |crushed )?tomatoes$/i, 'diced tomatoes'],
    [
      /^(?:(?:minced|flat-leaf|fresh) )*italian(?: flat-leaf)? parsley$|^(?:dried )?parsley flakes$/i,
      'parsley',
    ],
    [/^(?:mild |red )*enchilada sauce$/i, 'enchilada sauce red'],
    [/^(?:skinless |skin-on |boneless )*salmon fillets?$/i, 'salmon'],
    [/^(?:\d\d\/\d+|\d\d%(?: lean)?) ground beef$/i, 'ground beef'],
    [/^(?:oil-packed |chopped )*sun[- ]dried tomatoes$/i, 'sun-dried tomatoes'],
    [/^(?:grated )?parmasan(?: cheese)?$/i, 'parmesan cheese'],
    [
      /^(?:freshly |grated )*pecorino(?: romano)?(?: cheese)?$/i,
      'romano cheese',
    ],
    [/^whole[- ]berry cranberry sauce$/i, 'cranberry sauce'],
    [/^ranch salad dressing$|^refrigerated ranch dressing$/i, 'ranch dressing'],
    [/^(?:diamond crystal |morton |mineral )+(?:kosher )?salt$/i, 'salt'],
    [/^(?:butter[- ]flavou?red) shortening$/i, 'shortening'],
    [/^sweetcorn kernels$|^(?:whole )?kernel corn$/i, 'corn'],
    [
      /^(?:white )?whole wheat(?: pastry)? flour$|^white whole wheat flour$/i,
      'flour whole wheat',
    ],
    [/^(?:white |black )sesame seeds$/i, 'sesame seeds'],
    [/^mascarpone$/i, 'mascarpone cheese'],
    [
      /^(?:mozzarella (?:balls|pearls)|(?:mini|fresh) mozzarella(?: balls| pearls)?)$/i,
      'mozzarella cheese',
    ],
    [/^(?:red |light red |dark red )+kidney beans$/i, 'kidney beans'],
    [/^(?:granulated )?msg$/i, 'monosodium glutamate'],
    [
      /^(?:yellow |red |gold )*(?:mini|idaho) (?:yellow )?potatoes$/i,
      'potatoes',
    ],
    [/^tuscan kale$/i, 'kale'],
    [
      /^(?:persian|japanese|diced english seedless|english seedless) cucumbers?$/i,
      'cucumber',
    ],
    [/^yellow curry powder$/i, 'curry powder'],
    [/^(?:yellow\/red )?cherry tomatoes$/i, 'grape tomatoes'],
    [/^(?:very |ripe )*mashed (?:very )?(?:ripe )?bananas?$/i, 'banana'],
    [/^bella mushrooms$/i, 'mushrooms'],
    [/^(?:soft |plain |crumbled )*goat cheese(?: log)?$/i, 'goat cheese'],
    [/^smoked gouda(?: cheese)?$/i, 'gouda cheese'],
    [/^(?:thinly |sliced |thick )*(?:deli|black forest) ham$/i, 'ham'],
    [/^canned creamed corn$/i, 'creamed corn'],
    [/^(light|dark)-brown sugar$/i, 'brown sugar'],
    [/^(?:guajillo|pasilla) (?:chilies|chiles)$/i, 'dried chile'],
    [/^ancho (?:chilies|chiles)$/i, 'dried ancho chile'],
    [/^extra-firm tofu$/i, 'tofu'],
    [
      /^(?:sheets? )?(?:frozen )?puff pastry(?: (?:sheets?|squares))?$/i,
      'puff pastry',
    ],
    [/^(?:phyllo|filo)(?: (?:dough|pastry|sheets?))*$/i, 'phyllo dough'],
    [/^(chicken|beef) bouillon (?:cubes?|powder|granules)$/i, '$1 bouillon'],
    [
      /^(?:granulated )?(?:chicken )?bouillon(?: powder)?$/i,
      'chicken bouillon',
    ],
    [/^(?:instant |granulated )*espresso powder$/i, 'instant coffee'],
    [
      /^(?=.*(?:powder|dry))(?:whole |dry |powdered )+milk(?: powder)?$/i,
      'milk powder',
    ],
    [/^(?:dry )?egg noodles$/i, 'egg noodles'],
    [/^(?:sparkling water|seltzer|club soda)$/i, 'club soda'],
    [/^(?:bone-in |english-cut )*beef short ribs$/i, 'beef short ribs'],
    [/^(?:boneless )*(?:leg of lamb|lamb leg)$/i, 'lamb leg'],
    [/^beef chuck(?: roast)?$|^chuck roast$/i, 'beef chuck roast'],
    [/^dried (?:minced |chopped )?onions?$/i, 'dried onion flakes'],
    [
      /^(?:clear )?imitation vanilla(?: extract)?$/i,
      'imitation vanilla extract',
    ],
    [/^egg roll wrappers?$/i, 'egg roll wrappers'],
    [/^instant (vanilla|chocolate) pudding(?: mix)?$/i, '$1 pudding dry mix'],
    [/^(vanilla|chocolate) instant pudding(?: mix)?$/i, '$1 pudding dry mix'],
    [
      /^(?:strawberry|raspberry|cherry|lime|orange|lemon) (?:gelatin|jell-?o)(?: mix)?$/i,
      'gelatin dessert dry mix',
    ],
    [
      /^(?:(?:mini|regular|holiday|red|green|and) )*m&m[’']?s?(?: candies)?$/i,
      'milk chocolate candies coated',
    ],
    [/^chicken legs$/i, 'chicken leg'],
    [/^espresso$/i, 'coffee espresso'],
    [
      /^(?:(?:cooked|shredded|diced|chopped|rotisserie|grilled|leftover|roasted|roast) )+chicken( meat)?$/i,
      'chicken',
    ],
    [
      /^(?:(?:cooked|shredded|diced|chopped|rotisserie|grilled|leftover|roasted|roast) )+turkey( meat)?$/i,
      'turkey',
    ],
    [/^mashed (ripe )?bananas?$/i, 'banana raw'],
    [/^cola$/i, 'soft drink cola'],
    [/^hamburger$/i, 'ground beef'],
    // "Nuez" alone would find nutmeg, "nuez moscada".
    [/^nuez$/i, 'nueces'],
    [/^garbanzo( beans)?$/i, 'chickpeas'],
    // Recipes weigh potatoes raw; the singular name finds a baked one.
    [/^russet potato(es)?$/i, 'potatoes russet raw'],
    [/^red potato(es)?$/i, 'potatoes red raw'],
    [
      /^((yukon gold|gold|golden|yellow|white) )?potato(es)?$/i,
      'potatoes gold raw',
    ],
    [/^((ground|green|black) )*cardamom( pods?)?$/i, 'spices cardamom'],
    [/^(?:(?:low|lower|reduced|no)[- ]sodium) /i, ''],
    [
      /^(condensed )?(cream of (?:chicken|mushroom|celery))( condensed)?( soup)?$/i,
      'soup $2',
    ],
    [/^(mini(ature)? )?marshmallows$/i, 'candy marshmallow'],
    [/^marshmallow (fluff|creme|cream)$/i, 'topping marshmallow'],
    [
      /^white chocolate( (chips|morsels|chunks|bar))?$/i,
      'white chocolate candy',
    ],
    [/^(shredded |grated )*monterey jack( cheese)?$/i, 'monterey cheese'],
    [
      /^(shaved |grated )*parmigiano[- ]reggiano( cheese)?$/i,
      'parmesan cheese',
    ],
    [/^shaved parmesan( cheese)?$/i, 'parmesan cheese'],
    [/^goat cheese crumbles$/i, 'goat cheese'],
    [/^(crumbled )?gorgonzola( cheese)?$/i, 'blue cheese'],
    [/^nutella$/i, 'chocolate hazelnut spread'],
    [/^pico de gallo$/i, 'salsa pico de gallo'],
    [/^graham cracker (crumbs|sheets)$/i, 'graham crackers'],
    [/^graham cracker crust$/i, 'pie shell graham cracker'],
    [/^unbaked (9-inch )?pie crust$/i, 'pie shell'],
    [/^(unsweetened )?apple sauce$/i, 'applesauce unsweetened'],
    [/^(shredded )?purple cabbage$/i, 'red cabbage'],
    [
      /^(distilled )?white white vinegar$|^distilled white vinegar$/i,
      'vinegar distilled',
    ],
    [/^(fresh )?lemongrass$/i, 'lemon grass'],
    [/^pomegranate (arils|seeds)$/i, 'pomegranate'],
    [/^(golden|light|dark) brown sugar$/i, 'brown sugar'],
    [/^(dry )?orzo$/i, 'pasta'],
    [
      /^(rotini|ziti|rigatoni|dry fideo|fideo|tiny)( pasta| noodles)?$/i,
      'pasta',
    ],
    [/^(dry )?lasagna noodles$/i, 'pasta'],
    [/^(peppermint )?prosecco$|^champagne$/i, 'wine sparkling'],
    [/^dry white wine\*?$/i, 'wine white'],
    [/^tequila blanco$/i, 'tequila'],
    [/^bourbon$/i, 'whiskey'],
    [/^(amaretto|orange|raspberry) liqueur$|^triple sec$/i, 'liqueur'],
    [/^(agave (syrup|nectar))$/i, 'agave liquid sweetener'],
    [/^(raspberry|strawberry|apricot|fig) (jam|preserves)$/i, 'jam'],
    [/^apple butter$/i, 'fruit butter'],
    [/^tabasco( sauce)?$/i, 'hot pepper sauce'],
    [/^(daikon)( radish)?$/i, 'radishes oriental'],
    [/^(baby )?bok choy$/i, 'cabbage bok choy'],
    [/^(fresh )?(mung )?bean sprouts$/i, 'bean sprouts'],
    [/^savoy cabbage( leaves)?$/i, 'cabbage savoy'],
    [/^snap peas$/i, 'peas edible-podded'],
    [/^sourdough( bread)?$/i, 'sour dough bread'],
    [/^brioche bread$/i, 'brioche'],
    [/^(brown|white) mushrooms$/i, 'mushrooms'],
    [
      /^(peeled and cubed )?(butternut|honeynut)( squash(es)?)?$/i,
      'squash butternut',
    ],
    [/^(cool whip|frozen whipped topping)$/i, 'whipped topping'],
    [/^crisped rice cereal$/i, 'cereal rice crispy'],
    [/^corn ?flakes$/i, 'cereal corn flakes'],
    [/^(beetroot|(red|golden) beets)$/i, 'beets'],
    [/^(indian )?bay leaves$/i, 'bay leaf'],
    [/^(solid )?vegetable shortening$/i, 'shortening'],
    [/^canned coconut milk$|^full-fat canned coconut milk$/i, 'coconut milk'],
    [/^(chilli|chile) powder$/i, 'chili powder'],
    [
      /^(red )?chill?i flakes$|^(crushed )?red chill?i pepper$/i,
      'red pepper flakes',
    ],
    [/^(dry )?ginger powder$/i, 'ground ginger'],
    [/^clove powder$/i, 'ground cloves'],
    [/^(red )?enchilada sauce$/i, 'enchilada sauce red'],
    [/^turkey stock$/i, 'chicken broth'],
    [/^(black|dark) raisins$/i, 'raisins'],
    [/^(anchovy fillets|oil-packed anchovy fillets)$/i, 'anchovy'],
    [/^(salt) (\+|and) (black |white )?pepper.*$/i, 'salt'],
    [/^yellow potatoes$/i, 'potatoes'],
    [/^ginger ale$/i, 'soft drink ginger ale'],
    [/^(quick[- ]cooking )oatmeal$/i, 'oats'],
    [/^french (green )?lentils$/i, 'lentils'],
    [/^cooking sake$/i, 'wine rice'],
    [/^(clear )?rice wine$/i, 'wine rice'],
    [/^(smoked )?prosciutto$/i, 'ham prosciutto'],
    [/^caramel (squares|candies)$|^soft caramels$/i, 'candy caramel'],
    [/^(frozen )?(white )?english cucumber$/i, 'cucumber'],
    [/^(liquid )?curd$|^sour curd$/i, 'yogurt plain'],
    [/^besan$|^gram flour$/i, 'chickpea flour'],
    [
      /^(pumpkin puree|pumpkin purée|canned pumpkin( pur[eé]e)?)$/i,
      'pumpkin canned',
    ],
    [/^white pepper( powder)?$/i, 'white pepper'],
    [/^(cinnamon roll|granulated) sugar for (rolling|coating).*$/i, 'sugar'],
    [/^baguette$|^french baguette$/i, 'french bread'],
    [/^(extra[- ])?firm tofu$|^extra firm$/i, 'tofu'],
    [/^.*\bdried (tart )?(cranberries|cherries)$/i, 'dried $2'],
    [/^manicotti( shells)?$/i, 'pasta'],
    [
      /^diced tomatoes (and|with) (green )?chil(i|l)?(ies|es)$/i,
      'tomatoes with green chilies',
    ],

    [/^unsweetened( baking)? chocolate$/i, 'baking chocolate'],
    [
      /^(unsweetened (shredded |flaked |desiccated )?|(shredded |flaked |desiccated )unsweetened )coconut$/i,
      'unsweetened coconut',
    ],
    [
      /^(sweetened )?(shredded|flaked|desiccated) (sweetened )?coconut$/i,
      'shredded coconut',
    ],
    // The whole food only: "macaroni and cheese" isn't plain pasta.
    [
      /^(?:(?:dried|dry) )?(?:penne|(?:elbow )?macaroni|fusilli|rigatoni|farfalle|linguine|fettuccine)(?: pasta)?$/i,
      'pasta',
    ],
    // "Green pepper" alone is listed only cooked.
    [/^(red|green|yellow|orange) peppers?$/i, '$1 bell pepper'],
    // "Trigo" alone would also find buckwheat, "trigo-sarraceno".
    [/\b(harina|farinha) de trigo\b/i, '$1'],
    // "White" alone would find powdered sugar.
    [/\b(?:(?:granulated|white) )+sugar\b/i, 'sugar'],
    // The list has no crushed tomatoes, and would offer scalloped ones.
    [/\bcrushed tomatoes\b/i, 'diced tomatoes'],
    // Otherwise cherries.
    [/\bcherry tomatoes\b/i, 'grape tomatoes'],
    [/^((whole|peeled|plum) )+tomatoes$/i, 'tomatoes'],
    [/^((sharp|mild|aged|white) )*cheddar$/i, 'cheddar cheese'],
    [
      /^(parsley|rosemary|basil|cilantro|sage|thyme|mint) (leaves|sprigs)$/i,
      '$1',
    ],
    [/^maseca\b.*$/i, 'masa harina'],
    [/\b(turmeric|cumin|cinnamon|nutmeg|black pepper) powder\b/i, '$1'],
    [/\bcumin seeds?\b/i, 'cumin'],
    [/\b(fennel|mustard|coriander) seeds\b/i, '$1 seed'],
    [/^(ground coriander|coriander (powder|seed))$/i, 'coriander seed'],
    [/^((semi[- ]?sweet|bittersweet) )+chocolate$/i, 'chocolate chips'],
    [/^((mini|semi[- ]?sweet) )+chocolate chips$/i, 'chocolate chips'],
    [/^((extra[- ])?lean |organic )+(?=ground )/i, ''],
    [/^((white|red|yellow) )?miso( paste)?$/i, 'miso'],
    [/^mexican oregano$/i, 'oregano'],
    [/^rib[- ]?eye( steak)?$/i, 'beef steak'],
    [/^short pasta$/i, 'pasta'],
    // The list's "tenders" are breaded and fried.
    [/^chicken (breast )?(tenders|tenderloins)$/i, 'chicken breast'],
    [/\bnapa cabbage\b/i, 'chinese cabbage'],
    [/\b((organic|pure|raw) )*(cane|coconut) sugar\b/i, 'sugar'],
    [/^mixed mushrooms$/i, 'mushrooms'],
    [/^((light|dark) )?soy$|^tamari( sauce)?$/i, 'soy sauce'],
    [
      /^((fine|finely|coarse|coarsely) )?(ground|cracked) pepper$/i,
      'black pepper',
    ],
    [/^great northern beans$/i, 'white beans'],
    [/\bheavy\/whipping cream\b/i, 'heavy cream'],
    [/\bsalad onions?\b/i, 'green onions'],
    [/\bcapsicum\b/i, 'bell pepper'],
    [/\ballspice powder\b/i, 'allspice'],
    [/^red chill?i powder$/i, 'cayenne pepper'],
    [/^(black )?peppercorns$/i, 'black pepper'],
    [
      /^(ground\/dried|dried|ground|dry) mustard$|^mustard powder$/i,
      'mustard seed',
    ],
    [/^(shaoxing|shaoxing cooking|shaoxing rice) wine$/i, 'wine rice'],
    // Otherwise a mint julep.
    [/^((fresh|chopped) )*mint( leaves)?$/i, 'spearmint'],
    [/\b(thyme|rosemary|sage|mint) (sprigs?|leaves)$/i, '$1'],
    [/^(inch|") (piece|knob) /i, ''],
    [
      /^(yukon gold|fingerling|russet|baby yukon gold|gold) potatoes$/i,
      'potatoes',
    ],
    [
      /^((extra[- ]wide|wide|egg|cavatappi|ditalini) )+(noodles|pasta)$/i,
      'pasta',
    ],
    [/^((extra|sharp|white|mild|aged) )+cheddar( cheese)?$/i, 'cheddar cheese'],
    [/^half[- ]and[- ]half$/i, 'cream half and half'],
    [
      /^(thyme|rosemary|basil|sage|mint|parsley|cilantro) (sprigs?|leaves)$/i,
      '$1',
    ],
    [/\b(orange|lemon|lime) zest\b/i, '$1 peel'],
    [/^zest (orange|lemon|lime)$/i, '$1 peel'],
    [
      /^(neutral[- ])?(flavored |flavoured )?cooking oil$|^neutral[- ]flavou?red oil$/i,
      'oil',
    ],
    [/^(baby bella|cremini|crimini)( brown)? mushrooms$/i, 'mushrooms'],
    [/^(dry )?(red|white) wine$/i, 'wine $2'],
    [/^(red wine|rice|white wine|sherry) vinegar$/i, 'vinegar'],
    [
      /^(low[- ]moisture )?(whole milk )?mozzarella( cheese)?$/i,
      'mozzarella cheese',
    ],
    [/\bdutch[- ]process(ed)? cocoa\b/i, 'cocoa'],
    [/^((regular|plain|dry) )?bread ?crumbs$/i, 'breadcrumbs plain'],
    [/^skirt steak$/i, 'beef steak'],
    [/\bcollard greens\b/i, 'collards'],
    [/^(cold[- ])?smoked salmon$/i, 'salmon smoked'],
    [/^(pork )?(center[- ]cut )?(pork )?loin chops?$/i, 'pork chop'],
    [/^(instant|active dry)( dry)? yeast$/i, 'yeast active dry'],
    [/\blemon zest\b/i, 'lemon peel'],
    // The flakes, not the vegetable.
    [/^crushed red pepper( flakes)?$/i, 'red pepper flakes'],
    [/^(boneless )?pork (butt|shoulder)$/i, 'pork'],
    [/\b(red|green|brown) lentils\b/i, 'lentils'],
    [/^marinara( sauce)?$/i, 'spaghetti sauce'],
    // "Raw cashews" alone finds an entry listed only by the serving.
    [/^raw cashews$/i, 'cashews'],
    [/^lasagn[ae] (noodles?|sheets?)\b.*$/i, 'pasta'],
    [/\bcrab ?meat\b/i, 'crab'],
    [/^(leche|leite) de coco$/i, 'coconut milk'],
    // Pasta shells, not the shellfish the word would find.
    [/^(pasta )?shells$/i, 'pasta'],
    [/\b(kosher|sea|flaky) salt\b/i, 'salt'],
    [/^(italian|globe|japanese|chinese) eggplants?$/i, 'eggplant'],
    [/\btahini paste\b/i, 'tahini'],
    [/\b(bread|cake|self[- ](?:rising|raising|rizing)) flour\b/i, 'flour'],
    [/\bicing sugar\b/i, 'powdered sugar'],
    [/\b(caster|castor|superfine) sugar\b/i, 'sugar'],
    [/\b(heavy )?whipping cream\b/i, 'heavy cream'],
    [/^(sweet |smoked |hot )?paprika$/i, 'spices paprika'],
    [/\b(apple )?cider vinegar\b/i, 'vinegar cider'],
    [/\bwhite vinegar\b/i, 'vinegar distilled'],
    [/^hot sauce$/i, 'hot pepper sauce'],
    // Otherwise a stuffed pepper, and a veggie burger.
    [
      /^(?:(?:fresh|diced|chopped|sliced|minced) )*jalape[nñ]os?( peppers?)?$/i,
      'jalapeno peppers',
    ],
    [/^(ham)?burger (buns?|rolls?)$/i, 'roll white hamburger bun'],
    [/\b(sweet|hot|mild|spicy) italian sausage\b/i, 'italian sausage'],
    // Neither is measured, so the salt is offered rather than nothing.
    [
      /^(?:(?:kosher|sea|flaky) )?salt (and|&) ((freshly|cracked|ground) )*(black )?pepper$/i,
      'salt',
    ],
    [/^((?:fresh|freshly|grated|minced) )*ginger$/i, 'ginger root'],
  ];

  // Not in the list, which would offer another food instead.
  static readonly UNLISTED =
    /^(canned|firm|silken|(dried )?currants|(light|lite) coconut milk|coconut beverage|ham hocks?|port|baby leaf|pork bones|baby buns|cookie butter|fresh bread ?crumbs|fresh tarragon|bone-in beef short ribs|tomate frito|pimentón( dulce| picante)?|chocolate em pó|ice( cubes)?)$/i;

  // The list has these fresh only, at a fraction of the dried weight's calories.
  static readonly UNLISTED_DRIED =
    /\bdried (mango(es)?|blueberr(y|ies)|strawberr(y|ies)|apples?|bananas?|pineapple|peach(es)?|pears?|((porcini|shiitake) )?mushrooms?|apricots?)\b/i;

  // A food that is another dish or a stand-in, unless the line names it.
  static readonly ADDED: [RegExp, RegExp][] = [
    [/\btea\b/i, /\b(tea|té|chá)(?!\p{L})/iu],
    [/\bjuice\b/i, /\b(juiced?|jugo|zumo|suco|sumo)\b/i],
    [/\bdressing\b/i, /\b(dressing|aderezo|molho)\b/i],
    [/\bcake\b/i, /\b(cake|pastel|tarta|torta|bolo)\b/i],
    [/\bcoffee\b/i, /\b(coffee|espresso|café)(?!\p{L})/iu],
    [/\biced\b/i, /\b(iced|helado|gelado)\b/i],
    [/\bshellfish\b/i, /\b(shellfish|mariscos?|frutos do mar)\b/i],
    [/\bimitation\b/i, /\b(imitation|imitación|imitação)(?!\p{L})/iu],
    [/\bstuffed\b/i, /\b(stuffed|rellen[oa]s?|rechead[oa]s?)\b/i],
    [/\bsandwich\b/i, /(sandwich|sándwich|sanduíche|oreo)/i],
    [/\bchocolate milk\b/i, /\b(milk|leche|leite)\b/i],
    [/\bscalloped\b/i, /scalloped/i],
    [/\bmock\b/i, /\bmock\b/i],
    [/\bpickled\b/i, /(pickle|encurtid|curtid|conserva)/i],
    [/\bdulce de leche\b/i, /\b(dulce|doce)\b/i],
    [/\bsalad\b/i, /\b(salad|ensalada|salada)\b/i],
    [/\bturkey\b/i, /\b(turkey|pavo|peru)\b/i],
    [/\bmeatless\b/i, /\b(meatless|vegetal|vegan[oa]?)\b/i],
  ];

  // The kind a recipe means where the plain name is something else: the canned milk.
  static readonly PREFERRED: [RegExp, RegExp][] = [
    // Recipes weigh meat raw.
    [
      /\b(chicken breasts?|chicken thighs?|ground turkey|pechuga de pollo|peito de frango|pavo molido|peru mo[ií]do)$/i,
      /\braw\b/,
    ],
    [/\b(cod|tilapia|salmon|halibut|shrimp)( fillets?)?$/i, /\braw\b/],
    [/\b(coconut milk|(leche|leite) de coco)$/i, /^raw$/],
    // Their plain entries are cooked weights.
    [
      /\b(lentils?|lentejas|lentilhas?|quinoa|quinua)$/i,
      /^(raw|dry|uncooked)$/,
    ],
  ];

  // The list counts zucchini by the "squash".
  static readonly COUNTED_AS: Record<string, string> = {
    zucchini: 'squash',
    almond: 'nut',
    date: 'date, pitted',
    butter: 'cracker',
    pastry: 'sheet',
    dough: 'sheet',
    bouillon: 'cube',
    shiitake: 'mushroom',
    bread: 'pita',
    flour: 'tortilla',
    pecan: 'nut',
  };

  static readonly HEADED = /^(cabbage|cauliflower|lettuce|romaine lettuce)$/;

  static readonly SKINLESS = /\bskinless\b/i;

  static readonly SKIN_OFF = /skinless|skin not eaten/i;

  // A can of these is weighed with its liquid, which is about two fifths of it.
  static readonly CANNED_PULSES =
    /\b(chickpeas|garbanzos?( beans)?|(black|kidney|pinto|cannellini|white|navy|great northern) beans|black[- ]eyed peas|lentils)\b/i;

  static readonly DRAINED_SHARE = 0.6;

  // Grams in a cup, and in one of a food, where the list has neither.
  static readonly CUP_GRAMS: Record<string, number> = {
    // USDA 170026: half a cup diced is 75 g.
    Potatoes: 150,
    Onions: 160,
    Shallots: 160,
    Carrots: 128,
    'Dill weed': 9,
    Oats: 80,
    'Apple cider': 248,
    Semolina: 167,
    Tomatoes: 180,
    'Ground flaxseed': 112,
    Vodka: 222,
    Tequila: 224,
    Rum: 224,
    Whiskey: 224,
    Brandy: 224,
  };

  // USDA: rice flour 169714, semolina 168933.
  static readonly FLOUR_CUP_GRAMS: Record<string, number> = {
    rice: 158,
    semolina: 167,
  };

  // For ginger, an inch of the root.
  static readonly PIECE_GRAMS: Record<string, number> = {
    'Bay leaf': 0.2,
    Rosemary: 1,
    Thyme: 0.5,
    Spearmint: 0.5,
    Shallots: 30,
    // Roma: USDA 170457, one Italian tomato.
    Tomato: 62,
    'Ginger root': 6,
    // The juice of one fruit.
    'Lemon juice': 48,
    'Lime juice': 44,
    'Orange juice': 86,
  };

  // A flour of something else is not wheat flour.
  static readonly OTHER_FLOUR =
    /\b(almond|oat|coconut|rice|rye|chestnut|buckwheat|semolina) flour\b/i;

  // Portions that are a different cut of the food than a line means unless it says so.
  static readonly OTHER_FORM = /\b(mashed|pureed|ground|crust not eaten)\b/i;

  // Soaking swells these nearly threefold, so a cooked entry can't count them dried.
  static readonly PULSES =
    /\b(chickpeas|garbanzos?|(black|kidney|pinto|cannellini|white) beans|frijoles( negros)?|feij[aã]o( preto)?)\b/i;

  static readonly WEIGHT_UNITS: (IngredientUnit | null)[] = [
    IngredientUnit.Gram,
    IngredientUnit.Kilo,
    IngredientUnit.Ounce,
    IngredientUnit.Pound,
  ];

  static readonly DRIED_PULSES =
    /\b(dried|dry)\b.*\b(beans|chickpeas|garbanzos|lentils)\b/i;

  // "(or 3 cups cooked)" is an aside, not what the amount measures.
  static readonly ASIDE = /\((?!\s*cooked\b)[^()]*\)/gi;

  static readonly UNCOUNTABLE =
    /\b(baby potato|persian cucumber|baby bok choy|plus .*\byolks?\b)/i;

  static readonly FROM_CAN = /\b(cans?|canned|tins?)\b/i;

  // The weights a can is sold in: "15 oz black beans, drained" needn't say can.
  static readonly CAN_OUNCES = [14, 15, 15.5, 16, 28, 29, 30];

  static readonly FROM_DRY = /\b(dried|dry|soaked)\b/i;

  // Already the weight without its liquid.
  static readonly WEIGHED_DRAINED =
    /drained weight|(g|oz|ounces?)\)? drained\b/i;

  // Offal and trimmings, never meant unless the line says so.
  static readonly OFFCUT =
    /\b(separable fat|fat only|skin only|giblets|liver|heart|gizzard|feet)\b/i;

  // Cooked meat, as these are how it is cut up after.
  static readonly CUT_UP_MEAT =
    /\b(shredded|diced|cubed|chopped) (rotisserie )?(chicken|turkey)\b/i;

  static readonly COOKED_PORTION = /\bcooked\b/i;

  static readonly PINCH_TSP = 1 / 16;

  // A spoon or pinch of "pepper" is the spice, not the vegetable.
  static readonly SPICE_UNITS: (IngredientUnit | null)[] = [
    IngredientUnit.Tbsp,
    IngredientUnit.Tsp,
    IngredientUnit.Pinch,
  ];
}

function saysCooked({ text }: IngredientLine): boolean {
  return (
    Matching.COOKED.test(text.replace(Matching.ASIDE, '')) ||
    Matching.CUT_UP_MEAT.test(text) ||
    /\b(rotisserie|grilled|leftover)\b.*\b(chicken|turkey)\b/i.test(text)
  );
}

function fromCan({ text, quantity, unit }: IngredientLine): boolean {
  if (Matching.FROM_DRY.test(text)) return false;
  if (Matching.WEIGHED_DRAINED.test(text)) return true;
  if (Matching.FROM_CAN.test(text)) return true;
  return (
    /\bdrained\b/i.test(text) &&
    unit === IngredientUnit.Ounce &&
    Matching.CAN_OUNCES.includes(quantity ?? 0)
  );
}

function searchWords({ food, unit, text }: IngredientLine): string {
  if (/^pepper$/i.test(food) && Matching.SPICE_UNITS.includes(unit))
    return 'black pepper';
  // A spoon of plain "ginger" is the ground spice.
  if (
    /^ginger$/i.test(food) &&
    Matching.SPICE_UNITS.includes(unit) &&
    !/fresh|grated|minced|chopped|root|paste|piece/i.test(text)
  )
    return 'ground ginger';
  // A spoon of coriander is the ground seed; anything else is the herb.
  if (
    /\bcoriander( leaves| sprigs)?$/i.test(food) &&
    !/seed|ground|powder/i.test(food)
  )
    return Matching.SPICE_UNITS.includes(unit) &&
      !/fresh|chopped|leaves|bunch|sprig/i.test(text)
      ? 'coriander seed'
      : 'coriander leaves';
  return Matching.RENAMED.reduce(
    (words, [pattern, name]) => words.replace(pattern, name),
    food,
  );
}

/** A short word must be whole: "sal" isn't the start of salmon here. */
const holds = (word: string, typed: string) =>
  typed.length <= 3
    ? word === typed || word === `${typed}s` || word === `${typed}es`
    : word.startsWith(typed);

/** The best match, then others of the same name: "Oats" comes listed raw, rolled and steel cut. */
function findFoods(
  index: CommonFoodIndex,
  food: string,
  said: string,
): SearchResult[] {
  const name = englishNameOf(index);
  const detail = englishDetailOf(index);
  const isAnother = (r: SearchResult) =>
    Matching.ADDED.some(
      ([added, asked]) =>
        added.test(`${name(r)} ${detail(r)}`) && !asked.test(said),
    ) ||
    (Matching.OFFCUT.test(detail(r)) && !Matching.OFFCUT.test(said));
  const plainer = food
    .split(' ')
    .filter((word) => !Words.DESCRIBING.test(word))
    .join(' ');
  const aliases = aliasesOf(index);
  // Its name must hold the first or last word typed: a match on the detail alone offers
  // buttered pretzels for "unsalted butter".
  const search = (query: string) => {
    // "Roasted" alone would find roast potatoes for roasted cashews.
    const named = keyWords(query).filter((w) => !Words.DESCRIBING.test(w));
    const words = named.length ? named : keyWords(query);
    const ends = [words[0], words[words.length - 1]];
    return searchCommonFoods(index, query, Matching.CANDIDATES).filter((r) => {
      const named = [r.name, ...aliases(r)].flatMap((name) => wordsOf(name));
      return (
        !isAnother(r) &&
        ends.some((end) => named.some((word) => holds(word, end)))
      );
    });
  };
  let found = search(food);
  // "Old fashioned oats" is listed only by the serving, so plain oats can measure a cup.
  const byServing = !found.some((r) =>
    r.portions?.some((p) => p.label !== 'serving'),
  );
  if (byServing && plainer !== food) found = [...found, ...search(plainer)];
  const kind = Matching.COOKED.test(said.replace(Matching.ASIDE, ''))
    ? undefined
    : Matching.PREFERRED.find(([name]) => name.test(food))?.[1];
  const preferred = (r: SearchResult) => Number(!!kind?.test(detail(r)));
  const named = found.filter((r) => r.name === found[0].name);
  const skinOff = named.filter((r) => Matching.SKIN_OFF.test(detail(r)));
  return (Matching.SKINLESS.test(said) && skinOff.length ? skinOff : named)
    .slice()
    .sort((a, b) => preferred(b) - preferred(a));
}

/** The portion that counts one of the food: "large egg", "medium carrot", "breast". */
function countedPortion(
  portions: Portion[],
  name: string,
  size: IngredientSize | null,
): Portion | undefined {
  const full = name
    .split(',')[0]
    .toLowerCase()
    .replace(/(oes|s)$/, (end) => (end === 'oes' ? 'o' : ''));
  const noun = full.slice(full.lastIndexOf(' ') + 1);
  // Recipes mean large eggs unless they say otherwise.
  const wanted =
    size ??
    (noun === 'egg' || noun === 'yolk'
      ? IngredientSize.Large
      : IngredientSize.Medium);
  const labelled = (label: string) => portions.find((p) => p.label === label);
  // The list's whole squashes are mis-sized: a "medium" one of 11 g.
  if (noun === 'squash' && (labelled(`${wanted} squash`)?.grams ?? 0) < 50)
    return undefined;
  // Only a portion that counts the food itself, never a slice or a piece of it.
  return (
    [full, noun, Matching.COUNTED_AS[noun]]
      .map((word) => labelled(`${wanted} ${word}`))
      .find(Boolean) ??
    labelled(`${wanted} ${full}`) ??
    (Matching.HEADED.test(full)
      ? (labelled(`head, ${wanted}`) ??
        labelled(`head ${wanted}`) ??
        (size ? undefined : labelled('head')) ??
        (size === IngredientSize.Medium ? labelled('head') : undefined))
      : undefined) ??
    // An egg's white is listed by no size.
    (full === 'egg white' ? labelled(full) : undefined) ??
    (size && size !== IngredientSize.Medium ? undefined : labelled(full)) ??
    (size ? undefined : labelled(Matching.COUNTED_AS[noun])) ??
    // A plain "lemon" is the medium one.
    (size && size !== IngredientSize.Medium ? undefined : labelled(noun))
  );
}

/** The amount in one of the food's own units, or null when it can't be told. */
function measureFor(
  line: IngredientLine,
  name: string,
  start: Measure,
  /** Whether to fall back on a usual weight, once no entry of the food has its own. */
  usual = false,
): Measure | null {
  const { quantity, unit } = line;
  if (quantity === null) return null;
  // Quinoa's "cup, cooked" would count a dry cup as a third of what it is.
  // Its plain "cup" of pistachios is of nuts in the shell.
  const shelled = start.portions.some((p) => p.label === 'cup, without shell');
  const portions = start.portions.filter((p) => {
    if (shelled && p.label === 'cup') return false;
    if (!saysCooked(line) && Matching.COOKED_PORTION.test(p.label))
      return false;
    const form = Matching.OTHER_FORM.exec(p.label)?.[1];
    return !form || line.text.toLowerCase().includes(form.split(' ')[0]);
  });
  const inUnit = (label: string | null, amount = quantity): Measure => ({
    ...start,
    unit: label,
    // Grams worked out from a spoon needn't show hundredths.
    quantity:
      label === null && amount >= 10
        ? Math.round(amount)
        : Math.round(amount * 100) / 100,
  });
  // "cup, chopped" when the line says chopped, else a plain cup, else the first kind of cup.
  const labelled = (word: string) => {
    const ofUnit = portions.filter((p) =>
      new RegExp(`^${word}s?\\b`).test(p.label),
    );
    const said = line.text.toLowerCase();
    return (
      ofUnit.find((p) => said.includes(p.label.split(', ')[1] ?? '\n')) ??
      ofUnit.find((p) => p.label === word) ??
      ofUnit[0]
    );
  };

  switch (unit) {
    case IngredientUnit.Gram:
      return inUnit(null);
    case IngredientUnit.Kilo:
      return inUnit(null, quantity * 1000);
    case IngredientUnit.Ounce:
      return inUnit(WeightUnit.Oz);
    case IngredientUnit.Pound:
      return inUnit(WeightUnit.Lb);
    case IngredientUnit.Slice: {
      // A "snack-size" slice is listed too, a third of the usual one.
      const usualSlice = portions.find(
        (p) => p.label === 'medium or regular slice',
      );
      if (usualSlice && !/\b(thin|thick|small|large)\b/i.test(line.text))
        return inUnit(usualSlice.label);
    }
    // falls through
    case IngredientUnit.Clove:
    case IngredientUnit.Stick:
    case IngredientUnit.Stalk:
    case IngredientUnit.Can:
    case IngredientUnit.Block: {
      // A stalk of green onion is one of them.
      const portion =
        labelled(unit) ??
        (unit === IngredientUnit.Stalk && name === 'Green onions'
          ? countedPortion(portions, name, line.size)
          : undefined);
      return portion ? inUnit(portion.label) : null;
    }
    case IngredientUnit.Pinch: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const spoon = labelled(IngredientUnit.Tsp);
      return spoon ? inUnit(spoon.label, quantity * Matching.PINCH_TSP) : null;
    }
    case IngredientUnit.FlOz:
      if (labelled(VolumeUnit.FlOz)) return inUnit(VolumeUnit.FlOz);
    // falls through: a food without fl oz is weighed by its density, as ml are
    case IngredientUnit.Ml:
    case IngredientUnit.Litre: {
      const perUnit = {
        [IngredientUnit.FlOz]: Volumes.ML_PER_FL_OZ,
        [IngredientUnit.Ml]: 1,
        [IngredientUnit.Litre]: 1000,
      };
      const ml = quantity * perUnit[unit];
      if (labelled(VolumeUnit.Ml)) return inUnit(VolumeUnit.Ml, ml);
      const density = knownDensity(portions);
      return density === null ? null : inUnit(null, ml * density);
    }
    case IngredientUnit.Cup:
    case IngredientUnit.Tbsp:
    case IngredientUnit.Tsp: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const density = knownDensity(portions);
      if (density !== null)
        return inUnit(null, quantity * density * Volumes.HOUSEHOLD_ML[unit]);
      const cup =
        usual && !/steel[- ]cut|cortada/i.test(line.text)
          ? (Matching.CUP_GRAMS[name] ??
            // USDA 170427 and 169295.
            (name === 'Peppers' && /\b(bell pepper|capsicum)/i.test(line.text)
              ? 149
              : undefined) ??
            (name === 'Squash' && /\bbutternut/i.test(line.text)
              ? 140
              : undefined) ??
            (name === 'Flour'
              ? Matching.FLOUR_CUP_GRAMS[
                  Matching.OTHER_FLOUR.exec(line.text)?.[1].toLowerCase() ?? ''
                ]
              : undefined))
          : undefined;
      const share = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48 }[unit];
      return cup ? inUnit(null, quantity * cup * share) : null;
    }
    case null: {
      // The list's potato and cucumber are full-sized ones.
      // Nor can it count a small kind, or a yolk added to whole eggs.
      if (Matching.UNCOUNTABLE.test(line.text)) return null;
      const part = /^(Basil|Cilantro|Parsley)$/.test(name)
        ? /\b(leaf|leaves|sprigs?)\b/i.exec(line.text)?.[1]
        : undefined;
      const portion = part
        ? labelled(/^l/i.test(part) ? 'leaf' : 'sprig')
        : countedPortion(portions, name, line.size);
      // A sheet of pastry is not the one small pastry the list counts.
      if (/\bsheets?\b/i.test(line.text) && !portion?.label.includes('sheet'))
        return null;
      if (portion) return inUnit(portion.label);
      const piece = usual ? Matching.PIECE_GRAMS[name] : undefined;
      return piece ? inUnit(null, quantity * piece) : null;
    }
  }
}

/** The line with a can's weight cut to what is left once drained. */
function drained(line: IngredientLine): IngredientLine {
  const canned =
    (line.unit === IngredientUnit.Ounce || line.unit === IngredientUnit.Gram) &&
    fromCan(line) &&
    !Matching.WEIGHED_DRAINED.test(line.text) &&
    !/undrained|(not|don't|do not) drain|with (the |its )?(liquid|juice)/i.test(
      line.text,
    ) &&
    Matching.CANNED_PULSES.test(line.food);
  return canned && line.quantity !== null
    ? { ...line, quantity: line.quantity * Matching.DRAINED_SHARE }
    : line;
}

/** A food picked by hand, on the line's amount when it can be counted that way. */
function onLineAmount(
  line: IngredientLine,
  food: SearchResult,
  units: Units,
): SearchResult {
  const grams = gramsOf(food.servingLabel);
  if (grams === null) return food;
  const start = startingMeasure(food, grams, units);
  const measure =
    measureFor(line, food.name, start) ??
    measureFor(line, food.name, start, true);
  if (!measure) return food;
  const { unit, quantity } = measure;
  return { ...food, last: { unit, quantity } };
}

export function matchIngredients(
  lines: IngredientLine[],
  index: CommonFoodIndex,
  { units, showTiers }: { units: Units; showTiers: boolean },
): { items: SavedMealItem[]; unread: UnreadLine[] } {
  const items: SavedMealItem[] = [];
  const unread: UnreadLine[] = [];
  // Portion labels are English, so foods are counted by their English names.
  const english = englishNameOf(index);
  const detail = englishDetailOf(index);
  for (const read of lines) {
    const line = drained(read);
    // Asked of the weight as written, before a can's liquid is taken off it.
    const canned = fromCan(read);
    const words = searchWords(line);
    const plain = words
      .split(' ')
      .filter((word) => !Words.DESCRIBING.test(word))
      .join(' ');
    const blocked = (said: string) => {
      const bare = said
        .split(' ')
        .filter((word) => !Words.DESCRIBING.test(word))
        .join(' ');
      return (
        !line.food ||
        Matching.UNLISTED.test(said) ||
        Matching.UNLISTED.test(bare) ||
        Matching.UNLISTED_DRIED.test(said)
      );
    };
    const look = (said: string) => findFoods(index, said, line.text);
    const skip = blocked(words);
    let found = skip ? [] : look(words);
    if (!skip && !found.length && plain !== words) {
      const again = searchWords({ ...line, food: plain });
      if (!blocked(again)) found = look(again);
    }
    if (canned && !found.some((r) => !/\b(dry|raw)\b/i.test(detail(r)))) {
      const pulse = words
        .replace(
          /^.*\b(cannellini|white kidney|great northern) beans$/i,
          'white beans',
        )
        .replace(/^.*\bblack[- ]eyed peas$/i, 'blackeyed peas');
      if (pulse !== words) found = look(pulse);
    }
    const flour = Matching.OTHER_FLOUR.exec(line.food)?.[1].toLowerCase();
    if (flour)
      found = found.filter((r) =>
        `${english(r)} ${detail(r)}`.toLowerCase().includes(flour),
      );
    // A can of beans is soaked; the dry entry would count it nearly three times over.
    let fits = found;
    if (canned && Matching.CANNED_PULSES.test(line.food)) {
      const soaked = found.filter((r) => !/\b(dry|raw)\b/i.test(detail(r)));
      const canned = soaked.filter((r) => /\bcanned\b/i.test(detail(r)));
      fits = canned.length ? canned : soaked;
    }
    if (!fits.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.NoMatch,
        query: line.food,
        withLineAmount: (food) => onLineAmount(line, food, units),
      });
      continue;
    }
    // Recipes list dry weights, so a cooked food would count far too little.
    // "(makes 2 cups cooked)" doesn't say the amount is of cooked food.
    if (!canned) {
      const loose = fits.filter((r) => !/^canned\b/i.test(detail(r)));
      if (loose.length) fits = loose;
    }
    // By weight and from no can, pulses are weighed dry.
    const weighedDry =
      !canned &&
      !saysCooked(line) &&
      !/\bdrained\b/i.test(line.text) &&
      Matching.WEIGHT_UNITS.includes(line.unit) &&
      Matching.PULSES.test(line.food);
    if (weighedDry) {
      const dry = fits.filter((r) => /\b(raw|dry)\b/i.test(detail(r)));
      if (dry.length) fits = dry;
    }
    let asWritten = saysCooked(line)
      ? fits
      : fits.filter((r) => !Matching.COOKED.test(detail(r)));
    // A raw slice weighs about three times a cooked one.
    if (saysCooked(line))
      asWritten = asWritten.filter(
        (r) => !(english(r) === 'Bacon' && detail(r) === 'raw'),
      );
    if (
      Matching.DRIED_PULSES.test(line.text) ||
      (Matching.FROM_DRY.test(line.text) && Matching.PULSES.test(line.food))
    )
      asWritten = asWritten.filter((r) => /\b(raw|dry)\b/i.test(detail(r)));
    const uncooked = (r: SearchResult) =>
      saysCooked(line)
        ? !(english(r) === 'Bacon' && detail(r) === 'raw')
        : !Matching.COOKED.test(detail(r));
    // "Fresh spinach" finds only "fresh, cooked"; plain "spinach" is listed raw.
    const plainly = () => {
      const again = searchWords({
        ...line,
        food: line.food
          .split(' ')
          .filter((word) => !Words.DESCRIBING.test(word))
          .join(' '),
      });
      return !again || blocked(again) || /\bdried\b/i.test(line.text)
        ? []
        : look(again).filter(
            (r) =>
              uncooked(r) &&
              (!flour ||
                `${english(r)} ${detail(r)}`.toLowerCase().includes(flour)),
          );
    };
    if (!asWritten.length) asWritten = plainly();
    if (!asWritten.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.OnlyCooked,
        result: fits[0],
      });
      continue;
    }
    // Something counted ("1 zucchini") is bought raw, not pickled or canned.
    const raw = (r: SearchResult) => Number(/\braw\b/i.test(detail(r)));
    const ordered =
      line.unit === null
        ? [...asWritten].sort((a, b) => raw(b) - raw(a))
        : asWritten;
    const measured = (usual: boolean, from = ordered) =>
      from.map((result) => ({
        result,
        measure: measureFor(
          line,
          english(result),
          startingMeasure(result, 100, units),
          usual,
        ),
      }));
    const own = measured(false);
    // Another entry of the same food may have the cup this one lacks: "pecans, halves, raw"
    // has only a serving.
    const close = (r: SearchResult) =>
      Math.abs(r.calories - own[0].result.calories) <=
      own[0].result.calories * 0.1;
    const alike = () =>
      /steel[- ]cut|cortada/i.test(line.text)
        ? []
        : look(english(own[0].result)).filter(
            (r) => r.name === own[0].result.name && uncooked(r) && close(r),
          );
    const { result, measure } =
      own.find((m) => m.measure) ??
      measured(true).find((m) => m.measure) ??
      (line.quantity === null || flour
        ? undefined
        : (measured(false, alike()).find((m) => m.measure) ??
          measured(true, plainly().filter(close)).find((m) => m.measure))) ??
      own[0];
    if (!measure) {
      unread.push({ text: line.text, reason: LineProblem.NoAmount, result });
      continue;
    }
    // Food types are asked for, not guessed.
    if (showTiers && result.tier === null) {
      // Opens on the amount that was read.
      const { unit, quantity } = measure;
      unread.push({
        text: line.text,
        reason: LineProblem.NoType,
        result: { ...result, last: { unit, quantity } },
        item: {
          name: result.name,
          ...amountOf(measure),
          tier: 1,
          tierOverridden: false,
        },
      });
      continue;
    }
    items.push({
      name: result.name,
      ...amountOf(measure),
      tier: result.tier ?? 1,
      tierOverridden: false,
      pastedLine: line.text,
    });
  }
  return { items, unread };
}
