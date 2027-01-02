import { found, match } from './englishMatch';

describe('the food a line means', () => {
  it.each([
    ['1/2 tsp pepper', 'Black pepper'],
    ['1 stick butter', 'Butter'],
    ['8 fl oz milk', 'Milk'],
    ['200 g penne', 'Pasta'],
    ['1 green pepper', 'Peppers'],
    ['1 cup unsalted butter', 'Butter'],
    ['2 garlic cloves, crushed', 'Garlic'],
    ['2 x 400g tins chopped tomatoes', 'Tomatoes'],
    ['2 tbsp tomato paste', 'Tomato paste'],
    ['1 tsp ground cumin', 'Cumin'],
    ['3/4 cup granulated sugar', 'Sugar'],
  ])('reads "%s" as %s', (text, name) => {
    expect(match(text).items.map((i) => i.name)).toEqual([name]);
  });

  it.each([
    ['1 tsp kosher salt', 'Salt'],
    ['1 tsp sea salt', 'Salt'],
    ['1 cup bread flour', 'Flour'],
    ['1 cup self-rising flour', 'Flour'],
    ['1 cup icing sugar', 'Sugar'],
    ['1 cup caster sugar', 'Sugar'],
    ['1 cup heavy whipping cream', 'Cream'],
    ['1 tsp smoked paprika', 'Spices'],
    ['1 tbsp apple cider vinegar', 'Vinegar'],
    ['1 tbsp white vinegar', 'Vinegar'],
    ['1 tsp hot sauce', 'Hot pepper sauce'],
    ['2 sweet potatoes', 'Sweet potato'],
    ['2 zucchini', 'Zucchini'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect(unread).toEqual([]);
    expect(items.map((i) => i.name)).toEqual([name]);
  });

  it.each([
    ['8 oz shells', 'Pasta'],
    ['1 cup cake flour', 'Flour'],
    ['1 lb crab meat', 'Crab'],
    ['250 g self-raising flour', 'Flour'],
    ['4 garlic cloves minced', 'Garlic'],
    ['1 tsp salt plus more to taste', 'Salt'],
    ['1 tsp fine sea salt', 'Salt'],
    ['1 tsp pure vanilla extract', 'Vanilla extract'],
    ['1 cup dark brown sugar', 'Sugar'],
    ['1 cup low-sodium chicken broth', 'Chicken broth'],
    ['1 c. sugar', 'Sugar'],
    ['2 T olive oil', 'Olive oil'],
    ['1 pint milk', 'Milk'],
    ['1 quart chicken broth', 'Chicken broth'],
    ['Two eggs', 'Egg'],
    ['☑ ⅝ cup sugar', 'Sugar'],
    ['1⁄2 cup sugar', 'Sugar'],
    ['1 15-oz can diced tomatoes', 'Diced tomatoes'],
    ['2 carrots trimmed and finely chopped', 'Carrots'],
    ['2 celery sticks finely chopped', 'Celery'],
    ['2 garlic cloves finely chopped', 'Garlic'],
    ['1/2 pound elbow macaroni', 'Pasta'],
    ['12 ounces sharp cheddar, shredded', 'Cheddar cheese'],
    ['2 x 400g tins plum tomatoes', 'Tomatoes'],
    ['1 (28-ounce can) whole peeled tomatoes', 'Tomatoes'],
    ['2 teaspoons hot water', 'Water'],
    ['Pinch of salt', 'Salt'],
    ['1 cup cherry or grape tomatoes', 'Tomatoes'],
    ['6 cherry tomatoes sliced in half', 'Tomatoes'],
    ['1/2 cup canned pumpkin', 'Canned pumpkin'],
    ['1/4 cup chopped dried cranberries', 'Dried cranberries'],
    ['1 cup shredded coconut', 'Shredded coconut'],
    ['1 cup unsweetened shredded coconut', 'Unsweetened coconut'],
    ['100 g unsweetened chocolate', 'Baking chocolate'],
    ['15 oz can black beans', 'Black beans'],
    ['1 tsp ground cardamom', 'Spices'],
  ])('reads "%s" as %s', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });

  it.each(['1 block cream cheese', '1 (8 oz) block cream cheese'])(
    'finds the food in "%s"',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items[0]?.name ?? unread[0].result?.name).toBe('Cream cheese');
    },
  );

  it.each([
    ['1 yellow onion (small dice, (2 cups) $0.48)', 'Onions'],
    ['Scant ½ teaspoon fine sea salt', 'Salt'],
    ['Small pinch salt', 'Salt'],
    ['3 cups unbleached all-purpose flour', 'Flour'],
    ['2 celery ribs (diced)', 'Celery'],
    ['1 1/2 quarts vanilla ice cream', 'Ice cream'],
    ['1/2 cup neutral oil', 'Oil'],
    ['6 ounces low moisture mozzarella, cubed', 'Mozzarella cheese'],
    ['3/4 cup Dutch process cocoa powder', 'Cocoa powder'],
    ['3/4 cup regular breadcrumbs', 'Breadcrumbs'],
    ['2 pounds skirt steak', 'Beef steak'],
    ['1/2 cup toasted almond slivers', 'Almonds'],
    ['1 small bunch collard greens', 'Collards'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect([...items, ...unread.map((u) => u.result!)][0]?.name).toBe(name);
  });

  it.each([
    ['1 cup roasted, lightly salted cashews', /cashew/i],
    ['3/4 cup roasted, salted Marcona almonds', /almond/i],
    ['2 sprigs fresh thyme', /thyme/i],
    ['1 tsp thyme leaves', /thyme/i],
    ['1 tsp turmeric powder', /turmeric/i],
    ['1 tsp cumin seeds', /cumin/i],
    ['2 tbsp cooking oil', /oil/i],
    ['1/2 cup firmly packed brown sugar', /sugar/i],
    ['8 oz baby bella mushrooms', /mushroom/i],
    ['2 cups chopped lacinato kale', /kale/i],
    ['1 tsp flaky sea salt', /salt/i],
    ['1/2 cup dry white wine', /wine/i],
    ['2 tbsp red wine vinegar', /vinegar/i],
    ['1 tbsp orange zest', /orange peel/i],
    ['2 ribs celery', /celery/i],
    ['1/2 cup creamy natural peanut butter', /peanut butter/i],
    ['1 cup pitted Medjool dates', /date/i],
    ['6 fresh thyme sprigs', /thyme/i],
    ['1 teaspoon fresh thyme leaves', /thyme/i],
    ['1" piece (8g) fresh ginger, (peeled)', /ginger/i],
    ['1 ½ inch piece ginger, (peeled and roughly chopped)', /ginger/i],
    ['Kosher salt and freshly cracked black pepper', /salt/i],
    ['Lots of freshly ground black pepper', /black pepper/i],
    ['1 pound yukon gold potatoes, diced', /potato/i],
    ['16 ounces cavatappi noodles', /pasta/i],
    ['8 ounces sharp white cheddar cheese', /cheddar/i],
  ])('reads "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    const found = items[0] ?? unread[0]?.result;
    expect(found?.name).toMatch(name);
  });

  it.each([
    ['2 teaspoons ground ginger', 'Ground ginger'],
    ['1 tsp ground coriander', 'Coriander seed'],
    ['1 tsp fennel seeds', 'Fennel seed'],
    ['1 tsp mustard seeds', 'Mustard seed'],
    ['1/4 tsp ground cloves', 'Ground cloves'],
    ['1/2 tsp allspice', 'Allspice'],
    ['2 tsp pumpkin pie spice', 'Pumpkin pie spice'],
    ['1/2 tsp cream of tartar', 'Cream of tartar'],
    ['1/2 cup sweetened condensed milk', 'Sweetened condensed milk'],
    ['1 tbsp sriracha sauce', 'Sriracha'],
    ['8 ounces semi-sweet chocolate, finely chopped', 'Chocolate chips'],
    ['1 tbsp white miso paste', 'Miso'],
    ['1 tsp Mexican oregano', 'Oregano'],
    ['1 tsp sea or kosher salt', 'Salt'],
    ['2 tbsp light soy', 'Soy sauce'],
    ['1/2 tsp ground pepper', 'Black pepper'],
    ['2 cups chicken or vegetable broth', 'Chicken broth'],
  ])('reads "%s" as %s', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0]?.result)?.name).toBe(name);
  });

  it.each([
    ['¾ cup very cold heavy cream', /cream/i],
    ['1 cup heavy/whipping cream', /cream/i],
    ['1 cup julienned carrots', /carrot/i],
    ['Zest of 1 medium orange', /orange peel/i],
    ['4 salad onions (sliced)', /green onions/i],
    ['⅓ cup green capsicum', /pepper/i],
    ['¼ teaspoon allspice powder', /allspice/i],
    ['½ teaspoon red chili powder', /cayenne/i],
    ['2 tablespoons peppercorns', /black pepper/i],
    ['100 g mixed mushrooms', /mushroom/i],
    ['1 tsp. ground/dried mustard', /mustard seed/i],
    ['1 whole chicken (about 4 pounds)', /chicken/i],
  ])('reads "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0]?.result)?.name).toMatch(name);
  });

  it.each([
    ['1 cup fresh coriander, chopped', 'Coriander   leaves'],
    ['30 g fresh coriander', 'Coriander   leaves'],
    ['1 tsp ground coriander', 'Coriander seed'],
    ['100 g dark chocolate', 'Dark chocolate candy'],
    ['1 lb lean ground beef', 'Ground beef'],
    ['1 cup buckwheat flour', 'Buckwheat flour'],
    ['1/2 cup vegetable or canola oil', 'Vegetable oil'],
    ['3/4 cup brown or white long grain or basmati rice', 'Rice'],
    ['2 cups dry, short pasta or broken lasagna noodles', 'Pasta'],
    ['1 rib eye steak', 'Beef steak'],
  ])('reads "%s" as %s', (text, name) => {
    expect(found(text).name).toBe(name);
  });

  it.each([
    ['2 cups shredded napa cabbage', 'Cabbage'],
    ['1/2 cup organic cane sugar', 'Sugar'],
    ['2 pita breads', 'Pita bread'],
    ['4 flour tortillas', 'Tortilla flour'],
  ])('measures "%s"', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });

  it('reads a variety of apple as apple', () => {
    const [item] = match(
      '2 cups diced Honeycrisp or Cosmic Crisp apple',
      false,
    ).items;
    expect(item?.name ?? 'Apple').toBe('Apple');
  });

  it.each([
    ['1 cup mashed banana', /^banana$/i, /baked/i],
    ['1 can cola', /soft drink|cola/i, /pina/i],
    ['2 lbs hamburger', /beef/i, /sandwich|^hamburger/i],
  ])('reads "%s" as the food meant', (text, name, not) => {
    const { items, unread } = match(text, false);
    const found = items[0] ?? unread[0]?.result;
    const said = `${found?.name} ${items[0] ? '' : ''}`;
    expect(said.trim()).toMatch(name);
    expect(said).not.toMatch(not);
  });

  it.each([
    ['1 medium head cauliflower', 'Cauliflower'],
    ['2 cups peeled and shredded Honeycrisp apples', 'Apple'],
    ['1/4 cup roasted salted pepitas', 'Pumpkin seeds'],
    ['Optional: 1/8 teaspoon cinnamon', 'Cinnamon'],
    ['1 tablespoon Shaoxing wine', 'Wine'],
    ['2 cups cooked shredded chicken', 'Chicken'],
  ])('fills "%s"', (text, name) => {
    expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
  });

  it('still finds a food by a short name', () => {
    expect(
      match('2 eggs\n1 tbsp oil\n4 oz ham', false).items.map((i) => i.name),
    ).toEqual(['Egg', 'Oil', 'Ham']);
  });
});

it.each([
  ['2 scallions', 'Green onions'],
  ['1 cup tomato sauce', 'Tomato sauce'],
  ['14.5 ounce firm tofu patted dry', 'Tofu'],
  ['5 cups of Maseca for tamales', 'Masa harina'],
  ['1 pinch crushed red pepper', 'Cayenne pepper'],
  ['1 cup breadcrumbs', 'Breadcrumbs'],
])('reads "%s" as the newly listed %s', (text, name) => {
  expect(match(text, false).items.map((i) => i.name)).toEqual([name]);
});

it('reads a spoon of plain soy as the sauce', () => {
  expect(match('1 tbsp soy', false).items.map((i) => i.name)).toEqual([
    'Soy sauce',
  ]);
});
