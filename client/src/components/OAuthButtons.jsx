import { GoogleIcon, DiscordIcon, MicrosoftIcon } from './SocialIcons';
import { API_URL } from '../constants/apiConstants';

const OAuthButton = ({ provider, icon: Icon, bgColor, hoverColor, textColor = 'text-white' }) => {
    const handleClick = () => {
        window.location.href = `${API_URL}/auth/${provider}`;
    };

    return (
        <button
            onClick={handleClick}
            className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${bgColor} ${hoverColor} ${textColor} shadow-md hover:shadow-lg`}
        >
            <Icon size={20} />
            <span>Continue with {provider.charAt(0).toUpperCase() + provider.slice(1)}</span>
        </button>
    );
};

export const GoogleSignInButton = () => (
    <OAuthButton
        provider="google"
        icon={GoogleIcon}
        bgColor="bg-white"
        hoverColor="hover:bg-gray-100"
        textColor="text-gray-700"
    />
);

export const DiscordSignInButton = () => (
    <OAuthButton
        provider="discord"
        icon={DiscordIcon}
        bgColor="bg-[#5865F2]"
        hoverColor="hover:bg-[#4752C4]"
    />
);

export const MicrosoftSignInButton = () => (
    <OAuthButton
        provider="microsoft"
        icon={MicrosoftIcon}
        bgColor="bg-white"
        hoverColor="hover:bg-gray-100"
        textColor="text-gray-700"
    />
);
