import { Marked, type MarkedOptions, type Token, marked } from 'marked'

export function createMarkedInstance(): typeof marked {
  const instance = new Marked()
  const { extensions, ...defaults } = marked.defaults

  // Marked's plugin wrappers close over their original hooks, renderer, or tokenizer.
  instance.setOptions({
    ...defaults,
    extensions: extensions && {
      renderers: { ...extensions.renderers },
      childTokens: { ...extensions.childTokens },
      block: extensions.block?.slice(),
      inline: extensions.inline?.slice(),
      startBlock: extensions.startBlock?.slice(),
      startInline: extensions.startInline?.slice(),
    },
  })

  const setOptions = (options: Parameters<typeof marked.setOptions>[0]) => {
    instance.setOptions(options)
    return parse
  }

  const parse: typeof marked = Object.assign(instance.parse, {
    defaults: instance.defaults,
    getDefaults: marked.getDefaults,
    Hooks: marked.Hooks,
    Lexer: marked.Lexer,
    Parser: marked.Parser,
    Renderer: marked.Renderer,
    TextRenderer: marked.TextRenderer,
    Tokenizer: marked.Tokenizer,
    lexer: instance.lexer.bind(instance),
    parser: <ParserOutput = string, RendererOutput = string>(
      tokens: Token[],
      options?: MarkedOptions<ParserOutput, RendererOutput>,
    ) =>
      instance.Parser.parse(
        tokens,
        options ?? (instance.defaults as MarkedOptions<ParserOutput, RendererOutput>),
      ),
    walkTokens: instance.walkTokens.bind(instance),
    parse: instance.parse,
    parseInline: instance.parseInline,
    options: setOptions,
    setOptions,
    use: (...extensions: Parameters<typeof marked.use>) => {
      instance.use(...extensions)
      return parse
    },
  })

  Object.defineProperty(parse, 'defaults', {
    get: () => instance.defaults,
    set: (options: typeof marked.defaults) => {
      instance.defaults = options
    },
  })

  return parse
}
