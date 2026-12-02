
import { useEffect, useState } from 'react'
import {
  Search, Heart, ChefHat, Utensils, Clock, ArrowRight,
  Sparkles, Home, History, Bookmark, X, Menu, Globe2,
  PlayCircle, LoaderCircle, CookingPot, RefreshCw
} from 'lucide-react'

const API = 'https://www.themealdb.com/api/json/v1/1'

const readStorage = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function App() {
  const [meals, setMeals] = useState([])
  const [areas, setAreas] = useState([])
  const [search, setSearch] = useState('')
  const [activeArea, setActiveArea] = useState('')
  const [page, setPage] = useState('explore')
  const [selectedMeal, setSelectedMeal] = useState(null)
  const [favorites, setFavorites] = useState(() => readStorage('flavor-favorites'))
  const [recent, setRecent] = useState(() => readStorage('flavor-recent'))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detailLoading, setDetailLoading] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    fetchMeals('search.php?s=')
    fetch(`${API}/list.php?a=list`)
      .then(res => res.json())
      .then(data => setAreas(data.meals || []))
      .catch(() => setAreas([]))
  }, [])

  useEffect(() => {
    localStorage.setItem('flavor-favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('flavor-recent', JSON.stringify(recent))
  }, [recent])

  async function fetchMeals(endpoint) {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API}/${endpoint}`)
      if (!response.ok) throw new Error('Unable to connect to the recipe service.')
      const data = await response.json()
      setMeals(data.meals || [])
    } catch {
      setError('Something went wrong. Please check your internet connection and try again.')
      setMeals([])
    } finally {
      setLoading(false)
    }
  }

  function searchMeals(e) {
    e?.preventDefault()
    setPage('explore')
    setActiveArea('')
    fetchMeals(`search.php?s=${encodeURIComponent(search.trim())}`)
  }

  function filterArea(area) {
    setActiveArea(area)
    setSearch('')
    setPage('explore')
    fetchMeals(`filter.php?a=${encodeURIComponent(area)}`)
  }

  async function surpriseMe() {
    setPage('explore')
    setActiveArea('')
    setSearch('')
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API}/random.php`)
      const data = await response.json()
      setMeals(data.meals || [])
    } catch {
      setError('Could not find a surprise recipe. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function openMeal(meal) {
    setSelectedMeal(meal)
    setDetailLoading(true)
    setRecent(old => [
      meal,
      ...old.filter(item => item.idMeal !== meal.idMeal)
    ].slice(0, 10))

    try {
      const response = await fetch(`${API}/lookup.php?i=${meal.idMeal}`)
      const data = await response.json()
      if (data.meals?.[0]) setSelectedMeal(data.meals[0])
    } catch {
      // Keep the meal card information visible if details cannot load.
    } finally {
      setDetailLoading(false)
    }
  }

  function toggleFavorite(meal) {
    setFavorites(old =>
      old.some(item => item.idMeal === meal.idMeal)
        ? old.filter(item => item.idMeal !== meal.idMeal)
        : [meal, ...old]
    )
  }

  function isFavorite(id) {
    return favorites.some(item => item.idMeal === id)
  }

  function showPage(name) {
    setPage(name)
    setMobileMenu(false)
    setSelectedMeal(null)
    if (name === 'explore') {
      setActiveArea('')
      setSearch('')
      fetchMeals('search.php?s=')
    }
  }

  const displayedMeals = page === 'favorites'
    ? favorites
    : page === 'recent'
      ? recent
      : meals

  const navItems = [
    { id: 'explore', label: 'Explore Recipes', icon: Home },
    { id: 'favorites', label: 'My Favorites', icon: Heart },
    { id: 'recent', label: 'Recently Viewed', icon: History },
  ]

  return (
    <div className="min-h-screen bg-[#fffaf3] text-[#392d26]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#fffaf3]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <button onClick={() => showPage('explore')} className="flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f47d38] text-white">
              <ChefHat size={25} />
            </span>
            <span className="text-2xl font-black tracking-tight">
              Flavor<span className="text-[#ef813d]">Find.</span>
            </span>
          </button>

          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => showPage(item.id)}
                className={`flex items-center gap-2 text-sm font-semibold transition ${
                  page === item.id ? 'text-[#ed7935]' : 'text-[#78685e] hover:text-[#ed7935]'
                }`}
              >
                <item.icon size={17} />
                {item.label}
              </button>
            ))}
          </nav>

          <button
            className="rounded-xl border border-orange-100 p-2 md:hidden"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-orange-100 bg-white px-5 py-3 md:hidden">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => showPage(item.id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-semibold hover:bg-orange-50"
              >
                <item.icon size={18} /> {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">

        {/* HERO */}
        {page === 'explore' && (
          <>
            <section className="relative mt-7 overflow-hidden rounded-[2rem] bg-[#f8dfc8] px-7 py-12 sm:px-12 lg:mt-10 lg:flex lg:min-h-[390px] lg:items-center">
              <div className="relative z-10 max-w-xl">
                <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#d76b2d]">
                  <Sparkles size={15} /> Your daily dose of delicious
                </span>
                <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                  Discover your next
                  <span className="block text-[#e97835]">favorite meal.</span>
                </h1>
                <p className="mt-5 max-w-md text-base leading-7 text-[#70594a]">
                  Find inspiration for every craving. Explore recipes from around the world and make something wonderful.
                </p>

                <form onSubmit={searchMeals} className="mt-7 flex max-w-lg rounded-2xl bg-white p-2 shadow-lg shadow-orange-900/5">
                  <Search className="ml-3 mt-3 shrink-0 text-[#b49a88]" size={20} />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search pasta, chicken, dessert..."
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                  />
                  <button className="rounded-xl bg-[#ed803c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d96b2b]">
                    Search
                  </button>
                </form>
              </div>

              <div className="mt-9 flex justify-center lg:absolute lg:right-5 lg:top-1/2 lg:mt-0 lg:w-[48%] lg:-translate-y-1/2">
                <img
                  src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900"
                  alt="Fresh colorful meal"
                  className="h-64 w-full max-w-lg rounded-[2rem] object-cover shadow-2xl shadow-orange-900/10 lg:h-[310px]"
                />
              </div>
              <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-orange-300/30 blur-2xl" />
            </section>

            {/* SURPRISE BUTTON */}
            <section className="mt-7 flex flex-col items-start justify-between gap-4 rounded-3xl border border-orange-100 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#fff0df] text-[#ed803c]">
                  <Sparkles size={28} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">Feeling adventurous?</h2>
                  <p className="mt-1 text-sm text-[#8a786c]">Let us pick something delicious for you.</p>
                </div>
              </div>
              <button
                onClick={surpriseMe}
                className="flex items-center gap-2 rounded-xl bg-[#ed803c] px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#d96b2b]"
              >
                <Sparkles size={18} /> Surprise Me
              </button>
            </section>

            {/* CUISINES */}
            <section className="mt-12">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e27a39]">Explore the world</p>
                  <h2 className="mt-2 text-2xl font-black sm:text-3xl">Explore by cuisine</h2>
                </div>
                <Globe2 className="text-[#e58a51]" size={27} />
              </div>

              <div className="flex gap-3 overflow-x-auto pb-3">
                <button
                  onClick={() => {
                    setActiveArea('')
                    setPage('explore')
                    fetchMeals('search.php?s=')
                  }}
                  className={`shrink-0 rounded-full px-5 py-3 text-sm font-bold transition ${
                    !activeArea ? 'bg-[#ed803c] text-white' : 'border border-orange-100 bg-white text-[#735e50] hover:border-orange-300'
                  }`}
                >
                  All recipes
                </button>
                {areas.map(area => (
                  <button
                    key={area.strArea}
                    onClick={() => filterArea(area.strArea)}
                    className={`shrink-0 rounded-full px-5 py-3 text-sm font-bold transition ${
                      activeArea === area.strArea ? 'bg-[#ed803c] text-white' : 'border border-orange-100 bg-white text-[#735e50] hover:border-orange-300'
                    }`}
                  >
                    {area.strArea}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {/* RECIPE LIST */}
        <section className="mt-12" id="recipes">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e27a39]">
                {page === 'favorites' ? 'Your collection' : page === 'recent' ? 'Your browsing history' : 'Handpicked inspiration'}
              </p>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                {page === 'favorites' ? 'My Favorites' : page === 'recent' ? 'Recently Viewed' : activeArea ? `${activeArea} Recipes` : 'Find something delicious'}
              </h2>
            </div>
            {page === 'explore' && (
              <span className="text-sm text-[#9a887a]">{meals.length} recipes found</span>
            )}
          </div>

          {loading && page === 'explore' ? (
            <div className="flex min-h-52 flex-col items-center justify-center gap-3 text-[#e17b3b]">
              <LoaderCircle className="animate-spin" size={36} />
              <p className="text-sm font-semibold text-[#8a786c]">Finding delicious recipes...</p>
            </div>
          ) : error && page === 'explore' ? (
            <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
              <p className="font-semibold text-red-700">{error}</p>
              <button onClick={() => fetchMeals('search.php?s=')} className="mt-4 rounded-xl bg-[#ed803c] px-5 py-2 text-white">
                Try again
              </button>
            </div>
          ) : displayedMeals.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-orange-200 bg-white px-5 py-16 text-center">
              <CookingPot className="mx-auto text-[#e99a66]" size={42} />
              <h3 className="mt-4 text-xl font-extrabold">Nothing here yet</h3>
              <p className="mt-2 text-sm text-[#8a786c]">
                {page === 'favorites' ? 'Tap the heart on a recipe to save it here.' : page === 'recent' ? 'Recipes you open will appear here.' : 'Try another search or cuisine.'}
              </p>
              {page !== 'explore' && (
                <button onClick={() => showPage('explore')} className="mt-5 rounded-xl bg-[#ed803c] px-5 py-3 font-bold text-white">
                  Explore recipes
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayedMeals.map(meal => (
                <article key={meal.idMeal} className="group overflow-hidden rounded-3xl border border-orange-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-900/5">
                  <div className="relative overflow-hidden">
                    <img
                      src={meal.strMealThumb}
                      alt={meal.strMeal}
                      loading="lazy"
                      className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <button
                      onClick={() => toggleFavorite(meal)}
                      aria-label="Toggle favorite"
                      className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition ${
                        isFavorite(meal.idMeal) ? 'bg-[#ed803c] text-white' : 'bg-white text-[#ed803c] hover:bg-orange-50'
                      }`}
                    >
                      <Heart size={19} fill={isFavorite(meal.idMeal) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#d77a40]">
                      <Utensils size={14} /> {meal.strArea || meal.strCategory || 'Delicious recipe'}
                    </div>
                    <h3 className="line-clamp-2 min-h-12 text-lg font-extrabold leading-6">{meal.strMeal}</h3>
                    <button
                      onClick={() => openMeal(meal)}
                      className="mt-5 flex w-full items-center justify-between rounded-xl bg-[#fff1e4] px-4 py-3 text-sm font-bold text-[#d96e30] transition hover:bg-[#ed803c] hover:text-white"
                    >
                      View Recipe <ArrowRight size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* RECIPE DETAILS MODAL */}
      {selectedMeal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#24170f]/70 p-3 backdrop-blur-sm sm:p-6">
          <div className="relative my-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-[#fffaf3] shadow-2xl">
            <button
              onClick={() => setSelectedMeal(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 text-[#4c392d] shadow-lg hover:bg-orange-50"
              aria-label="Close recipe"
            >
              <X size={22} />
            </button>

            <div className="grid md:grid-cols-2">
              <img
                src={selectedMeal.strMealThumb}
                alt={selectedMeal.strMeal}
                className="h-64 w-full object-cover md:h-full md:min-h-[550px]"
              />
              <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-[#e27a39]">
                  {selectedMeal.strArea || 'Recipe'} · {selectedMeal.strCategory || 'Meal'}
                </p>
                <h2 className="mt-3 text-3xl font-black leading-tight">{selectedMeal.strMeal}</h2>

                <button
                  onClick={() => toggleFavorite(selectedMeal)}
                  className="mt-4 flex items-center gap-2 rounded-xl border border-orange-200 px-4 py-2 text-sm font-bold text-[#df7736] hover:bg-orange-50"
                >
                  <Heart size={17} fill={isFavorite(selectedMeal.idMeal) ? 'currentColor' : 'none'} />
                  {isFavorite(selectedMeal.idMeal) ? 'Remove Favorite' : 'Add to Favorites'}
                </button>

                {detailLoading && (
                  <p className="mt-5 flex items-center gap-2 text-sm text-[#d77a40]">
                    <LoaderCircle size={17} className="animate-spin" /> Loading full recipe...
                  </p>
                )}

                <h3 className="mt-7 flex items-center gap-2 text-xl font-black">
                  <Utensils className="text-[#ed803c]" size={20} /> Ingredients
                </h3>
                <div className="mt-3 space-y-2">
                  {Array.from({ length: 20 }, (_, i) => {
                    const ingredient = selectedMeal[`strIngredient${i + 1}`]
                    const measure = selectedMeal[`strMeasure${i + 1}`]
                    return ingredient?.trim() ? (
                      <div key={i} className="flex justify-between gap-3 border-b border-orange-100 py-2 text-sm">
                        <span className="font-semibold">{ingredient}</span>
                        <span className="text-right text-[#927e70]">{measure}</span>
                      </div>
                    ) : null
                  })}
                </div>

                <h3 className="mt-7 flex items-center gap-2 text-xl font-black">
                  <CookingPot className="text-[#ed803c]" size={21} /> Instructions
                </h3>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#776457]">
                  {selectedMeal.strInstructions || 'Instructions are not available.'}
                </p>

                {selectedMeal.strYoutube && (
                  <a
                    href={selectedMeal.strYoutube}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ed803c] px-5 py-3 text-sm font-bold text-white hover:bg-[#d96b2b]"
                  >
                    <PlayCircle size={18} /> Watch Tutorial
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-16 border-t border-orange-100 bg-[#fff5e9]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:flex-row sm:text-left lg:px-8">
          <div className="flex items-center gap-2 text-xl font-black">
            <ChefHat className="text-[#ed803c]" />
            Flavor<span className="text-[#ed803c]">Find.</span>
          </div>
          <p className="text-sm text-[#927e70]">
            Made with love for food lovers. Recipes powered by TheMealDB.
          </p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-sm font-bold text-[#d96e30]">
            Back to top ↑
          </button>
        </div>
      </footer>
    </div>
  )
}

export default App
