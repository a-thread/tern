export class RenamedProduce {
  static readonly RENAMED: [RegExp, string][] = [
    [/^(?:golden|seedless) raisins$/i, 'raisins'],
    [
      /^(?:sweet |ripe |crisp |firm |tart |baking )*(?:honeycrisp|granny smith|pink lady|cosmic crisp|gala|fuji|envy)(?: apples?)?$/i,
      'apple',
    ],
    [/^(?:firm |crisp |tart |baking |firm-ripe )+(apples?|pears?)$/i, '$1'],
    [/^bosc pears?$/i, 'pear'],
    [/^(?:craisins|dried sweetened cranberries)$/i, 'dried cranberries'],
    [/^(?:(?:sweet|yellow|vidalia|white|purple) )+onions?$/i, 'onions'],
    [/^(?:fire[- ]roasted )+(?:diced |crushed )?tomatoes$/i, 'diced tomatoes'],
    [
      /^(?:(?:minced|flat-leaf|fresh) )*italian(?: flat-leaf)? parsley$|^(?:dried )?parsley flakes$/i,
      'parsley',
    ],
    [/^(?:oil-packed |chopped )*sun[- ]dried tomatoes$/i, 'sun-dried tomatoes'],
    [/^sweetcorn kernels$|^(?:whole )?kernel corn$/i, 'corn'],
    [/^(?:red |light red |dark red )+kidney beans$/i, 'kidney beans'],
    [
      /^(?:yellow |red |gold )*(?:mini|idaho) (?:yellow )?potatoes$/i,
      'potatoes',
    ],
    [/^tuscan kale$/i, 'kale'],
    [
      /^(?:persian|japanese|diced english seedless|english seedless) cucumbers?$/i,
      'cucumber',
    ],
    [/^(?:yellow\/red )?cherry tomatoes$/i, 'grape tomatoes'],
    [/^(?:very |ripe )*mashed (?:very )?(?:ripe )?bananas?$/i, 'banana'],
    [/^bella mushrooms$/i, 'mushrooms'],
    [/^canned creamed corn$/i, 'creamed corn'],
    [/^(?:guajillo|pasilla) (?:chilies|chiles)$/i, 'dried chile'],
    [/^ancho (?:chilies|chiles)$/i, 'dried ancho chile'],
    [/^dried (?:minced |chopped )?onions?$/i, 'dried onion flakes'],
    [/^mashed (ripe )?bananas?$/i, 'banana raw'],
    // Recipes weigh potatoes raw; the singular name finds a baked one.
    [/^russet potato(es)?$/i, 'potatoes russet raw'],
    [/^red potato(es)?$/i, 'potatoes red raw'],
    [
      /^((yukon gold|gold|golden|yellow|white) )?potato(es)?$/i,
      'potatoes gold raw',
    ],
    [/^(shredded )?purple cabbage$/i, 'red cabbage'],
    [/^(fresh )?lemongrass$/i, 'lemon grass'],
    [/^pomegranate (arils|seeds)$/i, 'pomegranate'],
    [/^(daikon)( radish)?$/i, 'radishes oriental'],
    [/^(baby )?bok choy$/i, 'cabbage bok choy'],
    [/^(fresh )?(mung )?bean sprouts$/i, 'bean sprouts'],
    [/^savoy cabbage( leaves)?$/i, 'cabbage savoy'],
    [/^snap peas$/i, 'peas edible-podded'],
    [/^(brown|white) mushrooms$/i, 'mushrooms'],
    [
      /^(peeled and cubed )?(butternut|honeynut)( squash(es)?)?$/i,
      'squash butternut',
    ],
    [/^(beetroot|(red|golden) beets)$/i, 'beets'],
    [/^(black|dark) raisins$/i, 'raisins'],
    [/^yellow potatoes$/i, 'potatoes'],
    [/^(frozen )?(white )?english cucumber$/i, 'cucumber'],
    [
      /^(pumpkin puree|pumpkin purée|canned pumpkin( pur[eé]e)?)$/i,
      'pumpkin canned',
    ],
    [/^.*\bdried (tart )?(cranberries|cherries)$/i, 'dried $2'],
    // "Green pepper" alone is listed only cooked.
    [/^(red|green|yellow|orange) peppers?$/i, '$1 bell pepper'],
    // The list has no crushed tomatoes, and would offer scalloped ones.
    [/\bcrushed tomatoes\b/i, 'diced tomatoes'],
    // Otherwise cherries.
    [/\bcherry tomatoes\b/i, 'grape tomatoes'],
    [/^((whole|peeled|plum) )+tomatoes$/i, 'tomatoes'],
    [
      /^(parsley|rosemary|basil|cilantro|sage|thyme|mint) (leaves|sprigs)$/i,
      '$1',
    ],
    [/\bnapa cabbage\b/i, 'chinese cabbage'],
    [/^mixed mushrooms$/i, 'mushrooms'],
    [/\bsalad onions?\b/i, 'green onions'],
    [/\bcapsicum\b/i, 'bell pepper'],
    // Otherwise a mint julep.
    [/^((fresh|chopped) )*mint( leaves)?$/i, 'spearmint'],
    [/\b(thyme|rosemary|sage|mint) (sprigs?|leaves)$/i, '$1'],
    [
      /^(yukon gold|fingerling|russet|baby yukon gold|gold) potatoes$/i,
      'potatoes',
    ],
    [
      /^(thyme|rosemary|basil|sage|mint|parsley|cilantro) (sprigs?|leaves)$/i,
      '$1',
    ],
    [/\b(orange|lemon|lime) zest\b/i, '$1 peel'],
    [/^zest (orange|lemon|lime)$/i, '$1 peel'],
    [/^(baby bella|cremini|crimini)( brown)? mushrooms$/i, 'mushrooms'],
    [/\bcollard greens\b/i, 'collards'],
    [/\blemon zest\b/i, 'lemon peel'],
    [/^(italian|globe|japanese|chinese) eggplants?$/i, 'eggplant'],
    // Otherwise a stuffed pepper, and a veggie burger.
    [
      /^(?:(?:fresh|diced|chopped|sliced|minced) )*jalape[nñ]os?( peppers?)?$/i,
      'jalapeno peppers',
    ],
    [/^((?:fresh|freshly|grated|minced) )*ginger$/i, 'ginger root'],
  ];
}
