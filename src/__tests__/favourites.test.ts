import reducer, { toggleFavourite, setFavourites, clearFavourites } from '../features/favourites/favouritesSlice';

describe('favourites reducer', () => {
  it('adds and removes a country code', () => {
    const added = reducer(undefined, toggleFavourite('LKA'));
    expect(added.codes).toEqual(['LKA']);
    expect(reducer(added, toggleFavourite('LKA')).codes).toEqual([]);
  });
  it('restores saved favourites and clears them', () => {
    const restored = reducer(undefined, setFavourites(['LKA', 'FRA']));
    expect(restored.codes).toEqual(['LKA', 'FRA']);
    expect(reducer(restored, clearFavourites()).codes).toEqual([]);
  });
});
