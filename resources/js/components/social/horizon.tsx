import { useId } from 'react';

export const palettes = {
    ocean: [
        '#102255',
        '#2249b3',
        '#6995f4',
        '#ffbe98',
        '#ffefbf',
        '#2540a1',
        '#3973dd',
        '#80deda',
    ],
    sunset: [
        '#391633',
        '#862956',
        '#ed7771',
        '#ffc274',
        '#fff4ba',
        '#963755',
        '#c64863',
        '#ffb473',
    ],
    forest: [
        '#062f35',
        '#075563',
        '#30a598',
        '#ffe2a6',
        '#fff4c0',
        '#0b6063',
        '#168c7f',
        '#8bdcbd',
    ],
    iris: [
        '#220f4e',
        '#5537ac',
        '#a685f3',
        '#fdaecf',
        '#ffe4c2',
        '#593390',
        '#8864d8',
        '#f899fa',
    ],
} as const;

export type HorizonTheme = keyof typeof palettes;

export function CoverPicker({
    name,
    value,
    disabled,
    onChange,
}: {
    name: string;
    value: HorizonTheme;
    disabled: boolean;
    onChange?: (theme: HorizonTheme) => void;
}) {
    return (
        <fieldset disabled={disabled} className="min-w-0">
            <legend className="mb-2 text-sm font-extrabold">Cover theme</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(Object.keys(palettes) as HorizonTheme[]).map((theme) => (
                    <label
                        key={theme}
                        className="relative cursor-pointer overflow-hidden rounded-xl border has-checked:ring-2 has-checked:ring-primary has-checked:ring-offset-2 has-checked:ring-offset-card"
                    >
                        <span className="relative block h-14 overflow-hidden">
                            <Horizon theme={theme} />
                        </span>
                        <span className="flex min-h-9 items-center justify-between gap-1 px-2 text-xs font-bold capitalize">
                            {theme}
                            <input
                                className="accent-primary"
                                name={name}
                                type="radio"
                                value={theme}
                                {...(onChange
                                    ? {
                                          checked: value === theme,
                                          onChange: () => onChange(theme),
                                      }
                                    : { defaultChecked: value === theme })}
                            />
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

// A self-contained cover: no remote images or member uploads.
export function Horizon({ theme = 'ocean' }: { theme?: HorizonTheme }) {
    const id = useId().replaceAll(':', '');
    const [ink, mid, sky, haze, sun, ridge, sea, foam] = palettes[theme];
    const paint = (key: string) => 'url(#' + id + key + ')';

    return (
        <svg
            viewBox="0 0 760 240"
            preserveAspectRatio="xMaxYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
        >
            <defs>
                <linearGradient id={id + 'sky'} x2="0" y2="1">
                    <stop stopColor={mid} />
                    <stop offset=".36" stopColor={sky} />
                    <stop offset=".65" stopColor={haze} />
                    <stop offset="1" stopColor={foam} />
                </linearGradient>
                <linearGradient id={id + 'sea'} x2=".16" y2="1">
                    <stop stopColor={foam} />
                    <stop offset=".45" stopColor={sea} />
                    <stop offset="1" stopColor={mid} />
                </linearGradient>
                <linearGradient id={id + 'shade'}>
                    <stop stopColor={ink} />
                    <stop offset=".36" stopColor={ink} stopOpacity=".84" />
                    <stop offset=".78" stopColor={ink} stopOpacity="0" />
                </linearGradient>
                <radialGradient id={id + 'glow'}>
                    <stop stopColor={sun} stopOpacity=".75" />
                    <stop offset="1" stopColor={haze} stopOpacity="0" />
                </radialGradient>
            </defs>
            <path fill={paint('sky')} d="M0 0H760V240H0z" />
            <circle cx="595" cy="106" r="127" fill={paint('glow')} />
            <circle cx="595" cy="106" r="41" fill={sun} />
            <g fill="none" stroke={sun} opacity=".35">
                <circle cx="595" cy="106" r="50" />
                <circle cx="595" cy="106" r="68" />
                <path d="M433 65h68m-52 4h31m183 7h66m-42 5h31M515 112h95m-52 5h67" />
            </g>
            <path
                d="M0 120L277 68 368 108 403 99 421 106 456 90 496 120 534 114 591 142 652 110 670 116 725 86 760 106V182H0Z"
                fill={ridge}
                opacity=".36"
            />
            <path
                d="M0 82L332 61 393 113 424 103 460 124 491 121 552 151 652 152 695 132 728 135 760 121V175H0Z"
                fill={ridge}
                opacity=".7"
            />
            <path d="M0 150H760V240H0Z" fill={paint('sea')} />
            <path
                d="M0 125L338 82 390 121 409 121 442 136 470 141 497 157 530 164H0ZM760 115L719 141 684 146 647 156H760Z"
                fill={mid}
            />
            <path
                d="M557 152h81l-35 2 19 3-44 1 36 4-49 2 32 2-17 2 19 3-48-2 17-3-22-3 27-3-14-2 27-2z"
                fill={sun}
                opacity=".7"
            />
            <g stroke={foam} strokeLinecap="round" fill="none" opacity=".8">
                <path d="M484 171h55m-25 5h12m102-13h75m-46 6h35m-132 13h68m-110 8h24m-55 14h37m26-7h47m39-13h16m-132 38h44m47-10h91" />
            </g>
            <path d="M540 179h25l-5 5h-15Z" fill={ink} />
            <path d="M554 153v24h-13ZM556 160l8 17h-8Z" fill={sun} />
            <g stroke={ink} strokeWidth="1.7" fill="none" strokeLinecap="round">
                <path d="M499 49q6-1 10 5 2-7 9-9m-45 17q5-1 8 3 2-5 7-6m35 16q4 0 6 3 2-5 6-5" />
            </g>
            <path
                d="M0 117Q336 80 436 177L481 190 515 210 555 224 605 233 629 240H0ZM760 150L740 162 721 188 680 200 657 221 611 240H760Z"
                fill={ink}
            />
            <g fill={ink}>
                {[
                    [720, 195, 43],
                    [734, 180, 55],
                    [752, 178, 78],
                    [698, 210, 35],
                    [484, 200, 30],
                    [450, 185, 51],
                    [431, 178, 65],
                ].map(([x, y, h]) => (
                    <path
                        key={x}
                        transform={
                            'translate(' +
                            x +
                            ' ' +
                            y +
                            ') scale(' +
                            h / 60 +
                            ')'
                        }
                        d="M-1 3v-10h-11l7-15h-4l6-14h-3l6-24 6 24H3l6 14H5l7 15H1V3Z"
                    />
                ))}
            </g>
            <path fill={paint('shade')} d="M0 0H760V240H0z" />
        </svg>
    );
}
