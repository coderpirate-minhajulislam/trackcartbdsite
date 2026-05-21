import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
            {/* Track Cart "TC" icon */}
            <rect width="40" height="40" rx="8" fill="currentColor" opacity="0" />
            <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
                fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="18" fill="currentColor"
            >TC</text>
        </svg>
    );
}
