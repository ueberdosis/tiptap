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

const MATH_FUNCTIONS = new Set(
  (
    'calc min max clamp abs sign round mod rem sin cos tan asin acos atan atan2 pow sqrt ' +
    'hypot log exp'
  ).split(' '),
)

// The words a color function may hold besides numbers and colors: `none`, `from` and the
// channel names of relative colors, the color spaces and hue methods of `color()` and
// `color-mix()`, and the constants of `calc()`.
const KEYWORDS = new Set(
  (
    'none from in r g b h s l w a c x y z alpha srgb srgb-linear display-p3 a98-rgb ' +
    'prophoto-rgb rec2020 xyz-d50 xyz-d65 xyz lab lch oklab oklch hsl hwb shorter longer ' +
    'increasing decreasing hue e pi infinity -infinity nan'
  ).split(' '),
)

// A number with an optional unit or `%`, such as `50%`, `120deg` or `.5`. Each part matches
// one way only, so a long run of digits cannot make the pattern backtrack.
const NUMBER = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?(?:%|[a-z]+)?$/i

const OPERATORS = new Set(['+', '-', '*'])

// A function call as name and arguments, or `null` when the value is none or its parentheses
// do not match.
function readFunction(value: string): { name: string; args: string } | null {
  const open = value.indexOf('(')

  if (open < 1 || !value.endsWith(')')) {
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

// The arguments of a function, split at spaces, commas and slashes outside nested calls.
function splitArguments(args: string): string[] {
  const parts: string[] = []
  let depth = 0
  let part = ''

  for (const char of args) {
    if (char === '(') {
      depth += 1
    } else if (char === ')') {
      depth -= 1
    }

    if (depth === 0 && /[\s,/]/.test(char)) {
      parts.push(part)
      part = ''
    } else {
      part += char
    }
  }

  parts.push(part)

  return parts.filter(Boolean)
}

function isArgument(part: string, inMath: boolean): boolean {
  if (NUMBER.test(part) || KEYWORDS.has(part.toLowerCase()) || isCssColor(part)) {
    return true
  }

  if (inMath && OPERATORS.has(part)) {
    return true
  }

  const call = readFunction(part)

  return !!call && MATH_FUNCTIONS.has(call.name) && areArguments(call.args, true)
}

function areArguments(args: string, inMath: boolean): boolean {
  const parts = splitArguments(args)

  return parts.length > 0 && parts.every(part => isArgument(part, inMath))
}

// `var(--name)`, with any fallback, since the fallback is whatever the property takes.
function isVariable(call: { name: string; args: string }): boolean {
  return call.name === 'var' && /^\s*--[\w-]+\s*(?:,|$)/.test(call.args)
}

/**
 * Whether a value is a CSS color: a named color, a hex color, a color function or a
 * `var()`. It reads the value as text, so it gives the same answer in a browser and on a
 * server, where a DOM library may not know newer colors such as `oklch()`.
 *
 * The arguments of a color function have to be numbers, keywords such as `none` or `from`,
 * colors, or `calc()` and its relatives, so `rgb(banana)` is no color. Their count and order
 * are not checked.
 *
 * @param value - A trimmed CSS value.
 * @returns Whether it is a color.
 * @example isCssColor('oklch(70% 0.1 200)') // true
 */
export function isCssColor(value: string): boolean {
  if (NAMED_COLORS.has(value.toLowerCase()) || HEX_COLOR.test(value)) {
    return true
  }

  const call = readFunction(value)

  if (!call) {
    return false
  }

  if (isVariable(call)) {
    return true
  }

  return COLOR_FUNCTIONS.has(call.name) && areArguments(call.args, false)
}
