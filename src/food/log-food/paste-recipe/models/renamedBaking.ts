export class RenamedBaking {
  static readonly RENAMED: [RegExp, string][] = [
    [/^(?:sweetened )?coconut flakes$/i, 'shredded coconut'],
    [/^corn starch$/i, 'cornstarch'],
    [
      /^(?:rainbow |chocolate |christmas |holiday |halloween |festive |colored |nonpareil )*(?:sprinkles|jimmies)$/i,
      'candy sprinkles',
    ],
    [/^(?:coarse |white )*(?:sparkling|sanding|decorating) sugar$/i, 'sugar'],
    [
      /^(?:oreos?(?: cookies)?(?: with filling)?|(?:regular|classic) oreo cookies)$/i,
      'cookie chocolate sandwich',
    ],
    [/^(?:kraft )?(?:caramel bits|caramels)$/i, 'candy caramel'],
    [
      /^(?:crushed )?(?:peppermint )?candy canes?$|^peppermint candies$/i,
      'candy hard',
    ],
    [/^milk chocolate (?:chips|bar)$/i, 'milk chocolate'],
    [/^dark chocolate (?:chunks|squares)$/i, 'dark chocolate candy'],
    [
      /^(?:bittersweet|semi-?sweet) chocolate (?:baking squares|chips)$/i,
      'chocolate chips',
    ],
    [/^marshmallow cr[eè]me$/i, 'topping marshmallow'],
    [/^(?:mini|miniature) (?:white )?marshmallows$/i, 'candy marshmallow'],
    [/^(?:butter[- ]flavou?red) shortening$/i, 'shortening'],
    [
      /^(?:white )?whole wheat(?: pastry)? flour$|^white whole wheat flour$/i,
      'flour whole wheat',
    ],
    [/^(light|dark)-brown sugar$/i, 'brown sugar'],
    [
      /^(?:sheets? )?(?:frozen )?puff pastry(?: (?:sheets?|squares))?$/i,
      'puff pastry',
    ],
    [/^(?:phyllo|filo)(?: (?:dough|pastry|sheets?))*$/i, 'phyllo dough'],
    [
      /^(?:clear )?imitation vanilla(?: extract)?$/i,
      'imitation vanilla extract',
    ],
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
    [/^(mini(ature)? )?marshmallows$/i, 'candy marshmallow'],
    [/^marshmallow (fluff|creme|cream)$/i, 'topping marshmallow'],
    [
      /^white chocolate( (chips|morsels|chunks|bar))?$/i,
      'white chocolate candy',
    ],
    [/^nutella$/i, 'chocolate hazelnut spread'],
    [/^graham cracker (crumbs|sheets)$/i, 'graham crackers'],
    [/^graham cracker crust$/i, 'pie shell graham cracker'],
    [/^unbaked (9-inch )?pie crust$/i, 'pie shell'],
    [/^(golden|light|dark) brown sugar$/i, 'brown sugar'],
    [/^(agave (syrup|nectar))$/i, 'agave liquid sweetener'],
    [/^(raspberry|strawberry|apricot|fig) (jam|preserves)$/i, 'jam'],
    [/^apple butter$/i, 'fruit butter'],
    [/^(cool whip|frozen whipped topping)$/i, 'whipped topping'],
    [/^(solid )?vegetable shortening$/i, 'shortening'],
    [/^caramel (squares|candies)$|^soft caramels$/i, 'candy caramel'],
    [/^besan$|^gram flour$/i, 'chickpea flour'],
    [/^(cinnamon roll|granulated) sugar for (rolling|coating).*$/i, 'sugar'],
    [/^unsweetened( baking)? chocolate$/i, 'baking chocolate'],
    [
      /^(unsweetened (shredded |flaked |desiccated )?|(shredded |flaked |desiccated )unsweetened )coconut$/i,
      'unsweetened coconut',
    ],
    [
      /^(sweetened )?(shredded|flaked|desiccated) (sweetened )?coconut$/i,
      'shredded coconut',
    ],
    // "Trigo" alone would also find buckwheat, "trigo-sarraceno".
    [/\b(harina|farinha) de trigo\b/i, '$1'],
    // "White" alone would find powdered sugar.
    [/\b(?:(?:granulated|white) )+sugar\b/i, 'sugar'],
    [/^maseca\b.*$/i, 'masa harina'],
    [/^((semi[- ]?sweet|bittersweet) )+chocolate$/i, 'chocolate chips'],
    [/^((mini|semi[- ]?sweet) )+chocolate chips$/i, 'chocolate chips'],
    [/\b((organic|pure|raw) )*(cane|coconut) sugar\b/i, 'sugar'],
    [/\bdutch[- ]process(ed)? cocoa\b/i, 'cocoa'],
    [/^(instant|active dry)( dry)? yeast$/i, 'yeast active dry'],
    [/\b(bread|cake|self[- ](?:rising|raising|rizing)) flour\b/i, 'flour'],
    [/\bicing sugar\b/i, 'powdered sugar'],
    [/\b(caster|castor|superfine) sugar\b/i, 'sugar'],
  ];
}
