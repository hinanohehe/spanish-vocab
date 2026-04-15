export default function LanguageToggle({ lang, onToggle }) {
  return (
    <button className="lang-toggle" onClick={onToggle} title="Switch language">
      {lang === 'en' ? (
        <>🇬🇧 <span>English</span></>
      ) : (
        <>🇯🇵 <span>日本語</span></>
      )}
    </button>
  );
}
