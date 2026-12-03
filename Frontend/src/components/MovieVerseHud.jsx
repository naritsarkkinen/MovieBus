import { Film, LayoutGrid, LogOut, Plus, Trophy, Users } from 'lucide-react'
import MovieVerseGenreFilter from './MovieVerseGenreFilter'
import MovieVerseSearch from './MovieVerseSearch'

export default function MovieVerseHud({
  zones,
  zone,
  onZone,
  search,
  onSearch,
  searchResults,
  onPickMovie,
  activeGenre,
  onGenre,
  onCatalogue,
  onLeaderboard,
  dataSource,
  loadError,
  onFriends,
  friendsOpen,
  friendCount,
  name,
  avatar,
  onProfile,
  onCreateClub,
  profileOpen,
  onSignOut,
  profilePending,
}) {
  return (
    <header className="mv-hud">
      <div className="mv-hud-left">
        <div className="brand">
          <div className="brand-mark">
            <Film size={18} />
          </div>
          <span>
            MOVIE<span className="brand-accent">VERSE</span>
          </span>
        </div>
        <nav className="mv-hud-zones" aria-label="Discovery zones">
          {zones.map((z) => (
            <button
              key={z.id}
              className={zone === z.id ? 'selected' : ''}
              onClick={() => onZone(z.id)}
            >
              <span>{z.icon}</span> {z.name.replace(' Universe', '')}
            </button>
          ))}
        </nav>
      </div>

      <div className="mv-hud-center">
        <MovieVerseSearch
          search={search}
          onSearch={onSearch}
          results={searchResults}
          onPick={onPickMovie}
          onSeeAll={onCatalogue}
        />
        <MovieVerseGenreFilter activeGenre={activeGenre} onSelect={onGenre} />
      </div>

      <div className="mv-hud-right">
        <span
          className={'mv-data-badge ' + dataSource}
          title={
            dataSource === 'live'
              ? 'Movies are loaded from the MovieVerse API'
              : dataSource === 'loading'
                ? 'Loading movies'
                : 'Could not reach the MovieVerse API: ' + loadError
          }
        >
          <i />
          {dataSource === 'live'
            ? 'Live data'
            : dataSource === 'loading'
              ? 'Loading…'
              : 'Offline'}
        </span>
        <button className="mv-hud-button" onClick={onCatalogue}>
          <LayoutGrid size={16} /> Catalogue
        </button>
        <button
          className="icon-button"
          onClick={onLeaderboard}
          aria-haspopup="dialog"
          aria-label="XP leaderboard"
          title="XP leaderboard"
        >
          <Trophy size={18} aria-hidden="true" />
        </button>
        <button
          className="icon-button"
          onClick={onFriends}
          aria-expanded={friendsOpen}
          aria-controls="friends-panel"
          aria-label="Friends"
        >
          <Users size={18} />
          <span className="tiny-count">{friendCount}</span>
        </button>
        <button
          type="button"
          className="mv-hud-button create-club-button"
          onClick={onCreateClub}
          aria-haspopup="dialog"
        >
          <Plus size={16} />
          Create Club
        </button>
        {onSignOut && (
          <button type="button" className="icon-button hud-logout" onClick={onSignOut}
            disabled={profilePending} aria-label="Log out" title="Log out">
            <LogOut size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <button
        type="button"
        className="user-chip mv-bottom-profile"
        onClick={onProfile}
        aria-label={'Profile: ' + name}
        aria-expanded={profileOpen}
        aria-controls="profile-panel"
      >
        <span>{avatar}</span>
        <span className="profile-name">{name}</span>
      </button>
    </header>
  )
}
