import { Marked, type MarkedOptions, type Token, marked } from 'marked'

function copyPlugin<T extends object>(plugin: T | null | undefined): T | null | undefined {
  return (
    plugin && Object.create(Object.getPrototypeOf(plugin), Object.getOwnPropertyDescriptors(plugin))
  )
}

export function createMarkedInstance(): typeof marked {
  const instance = new Marked()
  const { extensions, hooks, renderer, tokenizer, ...defaults } = marked.defaults

  instance.setOptions({
    ...defaults,
    hooks: copyPlugin(hooks),
    renderer: copyPlugin(renderer),
    tokenizer: copyPlugin(tokenizer),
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
