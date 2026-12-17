// The named colors of CSS Color 4, with `transparent` and `currentcolor`, its system
// colors, and the deprecated system colors that Word still writes, such as `windowtext`.
const NAMED_COLORS = new Set(
  (
    'canvas canvastext accentcolor accentcolortext buttonborder buttonface buttontext field ' +
    'fieldtext graytext highlight highlighttext linktext mark marktext selecteditem ' +
    'selecteditemtext visitedtext activetext activeborder activecaption appworkspace ' +
    'background buttonhighlight buttonshadow captiontext inactiveborder inactivecaption ' +
    'inactivecaptiontext infobackground infotext menu menutext scrollbar threeddarkshadow ' +
    'threedface threedhighlight threedlightshadow threedshadow window windowframe windowtext ' +
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue ' +
    'blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk ' +
    'crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki ' +
    'darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen ' +
    'darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue ' +
    'dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite ' +
    'gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki ' +
    'lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan ' +
    'lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen ' +
    'lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen ' +
    'magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen ' +
    'mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream ' +
    'mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
    'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum ' +
    'powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown ' +
    'seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen ' +
    'steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow ' +
    'yellowgreen transparent currentcolor'
  ).split(' '),
)

const HEX_COLOR = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i

const COLOR_FUNCTIONS = new Set(
  'rgb rgba hsl hsla hwb lab lch oklab oklch color color-mix light-dark'.split(' '),
)

// The color functions that take three channels and an optional alpha.
const CHANNEL_FUNCTIONS = new Set('rgb rgba hsl hsla hwb lab lch oklab oklch'.split(' '))

const MATH_FUNCTIONS = new Set(
  (
    'calc min max clamp abs sign round mod rem sin cos tan asin acos atan atan2 pow sqrt ' +
    'hypot log exp'
  ).split(' '),
)

// The words a function may hold besides numbers and colors: `none`, `from` and the channel
// names of relative colors, the color spaces and hue methods of `color()` and `color-mix()`,
// the rounding strategies of `round()`, and the constants of `calc()`.
const KEYWORDS = new Set(
  (
    'none from in r g b h s l w a c x y z alpha srgb srgb-linear display-p3 a98-rgb ' +
    'prophoto-rgb rec2020 xyz-d50 xyz-d65 xyz lab lch oklab oklch hsl hwb shorter longer ' +
    'increasing decreasing hue up down nearest to-zero e pi infinity -infinity nan'
  ).split(' '),
)

// A number with an optional unit or `%`, such as `50%`, `120deg` or `.5`. Each part matches
// one way only, so a long run of digits cannot make the pattern backtrack.
const NUMBER = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?:%|[a-z]+)?$/i

// A custom color profile in `color()`, such as `--swop5c`.
const DASHED_IDENT = /^--[\w-]+$/

const OPERATORS = new Set(['+', '-'])

// Pasted HTML can nest calls without end. Deeper than this, a value is no color, so a
// check never runs out of stack.
const MAX_DEPTH = 32

// A function call as name and arguments, or `null` when the value is none or its parentheses
// do not match. A bare group such as `(1px + 2px)` reads as a call with an empty name.
function readFunction(value: string): { name: string; args: string } | null {
  const open = value.indexOf('(')

  if (open < 0 || !value.endsWith(')')) {
    return null
  }

  let depth = 0

  for (let index = open; index < value.length; index += 1) {
    if (value[index] === '(') {
      depth += 1
    } else if (value[index] === ')') {
      depth -= 1

      // Closed before the end, as in `rgb(0) (1)`.
      if (depth === 0 && index < value.length - 1) {
        return null
      }
    }
  }

  return depth === 0
    ? { name: value.slice(0, open).toLowerCase(), args: value.slice(open + 1, -1) }
    : null
}

// The arguments of a function, split at spaces, commas and slashes outside nested calls. In
// a math function, also at `*`, which needs no spaces around it.
function splitArguments(args: string, inMath: boolean): string[] {
  const separator = inMath ? /[\s,/*]/ : /[\s,/]/
  const parts: string[] = []
  let depth = 0
  let part = ''

  for (const char of args) {
    if (char === '(') {
      depth += 1
    } else if (char === ')') {
      depth -= 1
    }

    if (depth === 0 && separator.test(char)) {
      parts.push(part)
      part = ''
    } else {
      part += char
    }
  }

  parts.push(part)

  return parts.filter(Boolean)
}

type Context = { inMath: boolean; inColor: boolean; depth: number }

function isArgument(part: string, context: Context): boolean {
  if (NUMBER.test(part) || KEYWORDS.has(part.toLowerCase())) {
    return true
  }

  if (context.inColor && DASHED_IDENT.test(part)) {
    return true
  }

  if (context.inMath && isMathTerm(part, context)) {
    return true
  }

  return isColor(part, context.depth + 1) || isMath(part, context.depth + 1)
}

// What a math function takes besides numbers and calls: operators, a parenthesised group
// such as `(1px + 2px) * 2`, and `env()`.
function isMathTerm(part: string, context: Context): boolean {
  if (OPERATORS.has(part)) {
    return true
  }

  const depth = context.depth + 1
  const call = depth <= MAX_DEPTH ? readFunction(part) : null

  if (!call) {
    return false
  }

  return call.name === '' ? areArguments(call.args, { ...context, depth }) : isEnvironment(call)
}

function areArguments(args: string, context: Context): boolean {
  const parts = splitArguments(args, context.inMath)

  return parts.length > 0 && parts.every(part => isArgument(part, context))
}

// `var(--name)`, with any fallback, since the fallback is whatever the property takes.
function isVariable(call: { name: string; args: string }): boolean {
  return call.name === 'var' && /^\s*--[\w-]+\s*(?:,|$)/.test(call.args)
}

// `env(safe-area-inset-top)`, with any indices and fallback, since the value is a length
// the browser knows and the fallback is whatever the property takes.
function isEnvironment(call: { name: string; args: string }): boolean {
  return call.name === 'env' && /^\s*[a-z][\w-]*(?:\s+\d+)*\s*(?:,|$)/i.test(call.args)
}

// A relative color such as `rgb(from red r g b)` counts the channels after its origin. A
// `var()` can stand for several channels, so a call with one is not counted.
function hasChannels(call: { name: string; args: string }): boolean {
  if (!CHANNEL_FUNCTIONS.has(call.name)) {
    return true
  }

  const parts = splitArguments(call.args, false)
  const channels = parts[0]?.toLowerCase() === 'from' ? parts.slice(2) : parts

  if (channels.some(part => readFunction(part)?.name === 'var')) {
    return true
  }

  return channels.length === 3 || channels.length === 4
}

function isMath(value: string, depth: number): boolean {
  const call = depth <= MAX_DEPTH ? readFunction(value) : null

  return (
    !!call &&
    MATH_FUNCTIONS.has(call.name) &&
    areArguments(call.args, { inMath: true, inColor: false, depth })
  )
}

function isColor(value: string, depth: number): boolean {
  if (NAMED_COLORS.has(value.toLowerCase()) || HEX_COLOR.test(value)) {
    return true
  }

  const call = depth <= MAX_DEPTH ? readFunction(value) : null

  if (!call) {
    return false
  }

  return (
    isVariable(call) ||
    (COLOR_FUNCTIONS.has(call.name) &&
      hasChannels(call) &&
      areArguments(call.args, { inMath: false, inColor: call.name === 'color', depth }))
  )
}

/**
 * Whether a value is a CSS color: a named color, a hex color, a color function or a
 * `var()`. It reads the value as text, so it gives the same answer in a browser and on a
 * server, where a DOM library may not know newer colors such as `oklch()`.
 *
 * The arguments of a color function have to be numbers, keywords such as `none` or `from`,
 * colors, or `calc()` and its relatives, so `rgb(banana)` is no color. Functions such as
 * `rgb()` and `oklch()` need three channels and an optional alpha, so `rgb(0 0)` is no color.
 * The order of the arguments is not checked.
 *
 * @param value - A trimmed CSS value.
 * @returns Whether it is a color.
 * @example isCssColor('oklch(70% 0.1 200)') // true
 */
export function isCssColor(value: string): boolean {
  return isColor(value, 0)
}

/**
 * Whether a value is a `var()` with a custom property name, such as `var(--accent)`, and any
 * fallback. It lives here because it reads the call the same way as a color function.
 *
 * @param value - A trimmed CSS value.
 * @returns Whether it is a variable.
 * @example isCssVariable('var(--accent, red)') // true
 */
export function isCssVariable(value: string): boolean {
  const call = readFunction(value)

  return !!call && isVariable(call)
}

/**
 * Whether a value is a math function such as `calc()`, `min()` or `round()`, with numbers,
 * keywords, operators, parenthesised groups, `var()`, `env()` and other math functions as its
 * arguments. It lives here because it
 * checks its arguments the same way as a color function does.
 *
 * @param value - A trimmed CSS value.
 * @returns Whether it is a math function.
 * @example isCssMathFunction('calc(1px + 2px)') // true
 */
export function isCssMathFunction(value: string): boolean {
  return isMath(value, 0)
}
