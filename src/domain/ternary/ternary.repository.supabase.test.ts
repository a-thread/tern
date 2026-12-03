import type { TernClient } from '@shared/backend/supabase';
import { RouteId } from '../waypoints/models/routes';
import { JoinOutcome, TernaryRules } from './models/ternary';
import { createSupabaseTernaryRepository } from './ternary.repository.supabase';

function fakeDb(data: unknown = null, error: unknown = null) {
  const rpc = jest.fn().mockResolvedValue({ data, error });
  return { db: { rpc } as unknown as TernClient, rpc };
}

describe('Supabase ternary repository', () => {
  it('asks the server for the ternary as it stands on the caller’s day', async () => {
    const { db, rpc } = fakeDb({ id: 't', name: 'Sunday Walkers' });
    const ternary =
      await createSupabaseTernaryRepository(db).mine('2026-11-10');
    expect(rpc).toHaveBeenCalledWith('ternary_state', {
      p_today: '2026-11-10',
    });
    expect(ternary?.name).toBe('Sunday Walkers');
  });

  it('gives a member the server sent without a look their place', async () => {
    const { db } = fakeDb({
      id: 't',
      name: 'Silly goose',
      members: [
        { userId: 'a', name: 'You', you: true, presence: 'here' },
        { userId: 'b', name: 'Maya', you: false, presence: null, look: 5 },
        { userId: 'c', name: 'Jo', you: false, presence: null, look: null },
      ],
    });
    const ternary =
      await createSupabaseTernaryRepository(db).mine('2026-11-10');
    expect(ternary?.members.map((m) => m.look)).toEqual([0, 5, 2]);
  });

  it('is in no ternary when the server says so', async () => {
    const { db } = fakeDb(null);
    expect(
      await createSupabaseTernaryRepository(db).mine('2026-11-10'),
    ).toBeNull();
  });

  it('joins with the bird you chose, and reads the outcome', async () => {
    const { db, rpc } = fakeDb('full');
    expect(
      await createSupabaseTernaryRepository(db).join('KTW4QP', 'Ari', 3),
    ).toBe(JoinOutcome.Full);
    expect(rpc).toHaveBeenCalledWith('ternary_join', {
      p_code: 'KTW4QP',
      p_display_name: 'Ari',
      p_look: 3,
    });
  });

  it('asks which birds are flown in the ternary a code opens', async () => {
    const { db, rpc } = fakeDb([1, 4]);
    expect(
      await createSupabaseTernaryRepository(db).looksTaken('KTW4QP'),
    ).toEqual([1, 4]);
    expect(rpc).toHaveBeenCalledWith('ternary_taken_looks', {
      p_code: 'KTW4QP',
    });
  });

  it('has no birds to show for a code no ternary has', async () => {
    const { db } = fakeDb(null);
    expect(
      await createSupabaseTernaryRepository(db).looksTaken('ZZZ999'),
    ).toBeNull();
  });

  it('changes your bird, and says when a friend already flies it', async () => {
    const { db, rpc } = fakeDb(false);
    expect(await createSupabaseTernaryRepository(db).setLook(5)).toBe(false);
    expect(rpc).toHaveBeenCalledWith('ternary_set_look', { p_look: 5 });
  });

  it('brings a fish with the daily cap', async () => {
    const { db, rpc } = fakeDb();
    await createSupabaseTernaryRepository(db).bringFish('maya', '2026-11-10');
    expect(rpc).toHaveBeenCalledWith('ternary_bring_fish', {
      p_to: 'maya',
      p_day: '2026-11-10',
      p_max: TernaryRules.MAX_FISH_PER_DAY,
    });
  });

  it('sends a meal’s recipe with it, to save as a friend’s own', async () => {
    const { db, rpc } = fakeDb();
    const items = [
      {
        name: 'Lentils',
        servings: 1,
        servingLabel: '1 cup',
        calories: 230,
        protein: 18,
        carbs: 40,
        fat: 1,
        tier: 1 as const,
      },
    ];
    await createSupabaseTernaryRepository(db).bringDish('1-iceland', {
      name: 'Soup',
      foods: ['Lentils'],
      items,
      servings: 4,
    });
    expect(rpc).toHaveBeenCalledWith('ternary_bring_dish', {
      p_stop: '1-iceland',
      p_name: 'Soup',
      p_foods: ['Lentils'],
      p_items: items,
      p_servings: 4,
    });
  });

  it('checks a friend’s recipe as it arrives, dropping what can’t be saved', async () => {
    const { db } = fakeDb({
      id: 't',
      name: 'Silly goose',
      members: [],
      dishes: [
        {
          id: 'd',
          name: 'Soup',
          foods: ['Lentils'],
          servings: 900,
          items: [
            { name: 'Lentils', servings: 1, calories: 230, tier: 9 },
            { name: '', servings: 1 },
            'not a food',
          ],
        },
        { id: 'e', name: 'Old', foods: ['Rice'], items: null },
      ],
    });
    const t = await createSupabaseTernaryRepository(db).mine('2026-11-28');
    const [soup, old] = t!.dishes;
    expect(soup.items).toHaveLength(1);
    expect(soup.items![0]).toMatchObject({ name: 'Lentils', tier: 3 });
    expect(soup.servings).toBe(100);
    expect(old.items).toBeUndefined();
  });

  it('passes a server failure on', async () => {
    const { db } = fakeDb(null, new Error('Ternaries need Tern Plus'));
    await expect(createSupabaseTernaryRepository(db).leave()).rejects.toThrow(
      'Ternaries need Tern Plus',
    );
  });

  it('starts a ternary on the chosen route, as the chosen bird', async () => {
    const { db, rpc } = fakeDb();
    await createSupabaseTernaryRepository(db).create(
      'Silly Goose',
      'Aiden',
      RouteId.Netherlands,
      4,
    );
    expect(rpc).toHaveBeenCalledWith('ternary_create', {
      p_name: 'Silly Goose',
      p_display_name: 'Aiden',
      p_route: 'netherlands',
      p_look: 4,
    });
  });
});
