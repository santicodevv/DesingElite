import { DiscordIcon, YoutubeIcon } from './BrandIcons';

const DISCORD_URL = import.meta.env.VITE_DISCORD_LINK || 'https://discord.gg/NQ79pWHJmP';
const YOUTUBE_URL = import.meta.env.VITE_YOUTUBE_LINK || 'https://www.youtube.com/@Dise%C3%B1osElite';

export default function SocialLinks() {
  return (
    <div className="social">
      <a href={DISCORD_URL} target="_blank" rel="noreferrer" aria-label="Discord"><DiscordIcon size={24} /></a>
      <a href={YOUTUBE_URL} target="_blank" rel="noreferrer" aria-label="YouTube"><YoutubeIcon size={24} /></a>
    </div>
  );
}
