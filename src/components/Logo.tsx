interface LogoProps {
    size?: number
    className?: string
}

// Logo du wiki : une lune croissante avec deux crocs (la nuit + les vampires)
export default function Logo({ size = 28, className }: LogoProps) {
    return (
        <svg width={size} height={size} viewBox="11.4 -22.6 233.3 233.3" className={className} aria-hidden="true">
            <path fill="currentColor" d="M229.91 163.75 A108 108 0 1 0 26.09 163.75 A102 102 0 0 1 229.91 163.75 Z M74.71 77.53 L107.66 122.32 L96.43 67.86 Z M159.57 67.86 L148.34 122.32 L181.29 77.53 Z " />
        </svg>
    )
}
