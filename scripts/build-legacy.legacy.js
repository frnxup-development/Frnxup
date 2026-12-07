#!/usr/bin/env node
'use strict';
/*
 * Frnxup legacy-browser build.
 * Generates parallel .legacy.js and .legacy.css assets without overwriting
 * maintainable source files. HTML is switched to the generated assets.
 */
var fs = require('fs');
var path = require('path');
var ts = require('typescript');
var postcss = require('postcss');
var autoprefixer = require('autoprefixer');
var ROOT = path.resolve(__dirname, '..');
var BROWSERS = ['Chrome >= 79', 'Opera >= 66', 'Firefox >= 75', 'Safari >= 13.1', 'not dead'];
var TS_OPTIONS = {
    target: ts.ScriptTarget.ES5,
    module: ts.ModuleKind.ESNext,
    isolatedModules: true,
    downlevelIteration: true,
    removeComments: false,
    alwaysStrict: false,
    importHelpers: false,
    noEmitHelpers: false
};
function walk(dir, output) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(function (entry) {
        var full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name !== 'node_modules' && entry.name !== '.git')
                walk(full, output);
        }
        else
            output.push(full);
    });
}
function listFiles(ext) {
    var all = [];
    walk(ROOT, all);
    return all.filter(function (file) {
        return file.toLowerCase().endsWith(ext) && !/\.legacy\.(js|css)$/i.test(file);
    });
}
function failOnDiagnostics(result, label) {
    var errors = (result.diagnostics || []).filter(function (item) {
        return item.category === ts.DiagnosticCategory.Error;
    });
    if (!errors.length)
        return;
    var messages = errors.map(function (item) {
        return ts.flattenDiagnosticMessageText(item.messageText, '\n');
    });
    throw new Error('Could not transpile ' + label + ':\n' + messages.join('\n'));
}
function transpile(source, fileName) {
    var result = ts.transpileModule(source, {
        fileName: fileName,
        reportDiagnostics: true,
        compilerOptions: TS_OPTIONS
    });
    failOnDiagnostics(result, fileName);
    return result.outputText;
}
function rewriteLegacyDynamicReferences(source, relativePath) {
    if (relativePath === 'js/config.js') {
        source = source.replace('language.js?v=20261204-language-fullpage-v3', 'language.legacy.js?v=20261204-language-fullpage-v3');
    }
    if (relativePath === 'js/layout.js') {
        source = source.replace('language.js?v=20261204-language-60-v1', 'language.legacy.js?v=20261204-language-60-v1');
        source = source.replace('Css/frnxup-preferences.css', 'Css/frnxup-preferences.legacy.css');
        source = source.replace("Css/unified-sidebar.css", "Css/unified-sidebar.legacy.css");
        source = source.replace('`js/${file}?v=20261207-celebrations-v1`', '`js/${file.replace(/\\.js$/, ".legacy.js")}?v=20261207-celebrations-v1`');
    }
    if (relativePath === 'js/core.js') {
        source = source.replace('/Css/content-states.css', '/Css/content-states.legacy.css');
        source = source.replace(/crypto\.randomUUID\(\)/g, 'window.FRNXUP_BROWSER_COMPAT.uuid()');
    }
    return source;
}
function rewriteScriptUrl(url) {
    if (!url || /^(?:https?:)?\/\//i.test(url) || /^(?:data:|blob:|javascript:|#)/i.test(url))
        return url;
    var match = url.match(/^(.*?)(\.js)(\?[^#]*)?(#.*)?$/i);
    if (!match || /\.legacy\.js$/i.test(match[1] + match[2]) || /frnxup-legacy-compat\.js$/i.test(match[1] + match[2]))
        return url;
    return match[1] + '.legacy.js' + (match[3] || '') + (match[4] || '');
}
function rewriteStyleUrl(url) {
    if (!url || /^(?:https?:)?\/\//i.test(url) || /^(?:data:|blob:|javascript:|#)/i.test(url))
        return url;
    var match = url.match(/^(.*?)(\.css)(\?[^#]*)?(#.*)?$/i);
    if (!match || /\.legacy\.css$/i.test(match[1] + match[2]) || /legacy-browser-compat\.css$/i.test(match[1] + match[2]))
        return url;
    return match[1] + '.legacy.css' + (match[3] || '') + (match[4] || '');
}
function annotateInlineFlexGap(html) {
    return html.replace(/<[a-z][^<>]*>/gi, function (tag) {
        var styleMatch = tag.match(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i);
        if (!styleMatch)
            return tag;
        var currentClass = (tag.match(/\bclass\s*=\s*(["'])([\s\S]*?)\1/i) || [null, null, ''])[2];
        if (/(?:^|\s)fx-inline-flex-gap(?:\s|$)/.test(currentClass))
            return tag;
        var parsed;
        try {
            parsed = postcss.parse('x{' + styleMatch[2] + '}').first;
        }
        catch (_) {
            return tag;
        }
        var values = { display: '', direction: 'row', wrap: 'nowrap', rowGap: '', columnGap: '' };
        parsed.walkDecls(function (decl) {
            var prop = decl.prop.toLowerCase();
            if (prop === 'display')
                values.display = decl.value.toLowerCase();
            if (prop === 'flex-direction')
                values.direction = decl.value.toLowerCase();
            if (prop === 'flex-wrap')
                values.wrap = decl.value.toLowerCase();
            if (prop === 'gap') {
                var parts = splitSpace(decl.value);
                values.rowGap = parts[0] || '';
                values.columnGap = parts[1] || parts[0] || '';
            }
            if (prop === 'row-gap')
                values.rowGap = decl.value;
            if (prop === 'column-gap')
                values.columnGap = decl.value;
        });
        if (!/(?:^|-)flex$/.test(values.display) || (!values.rowGap && !values.columnGap))
            return tag;
        if (values.rowGap === 'normal')
            values.rowGap = '';
        if (values.columnGap === 'normal')
            values.columnGap = '';
        if (!values.rowGap && !values.columnGap)
            return tag;
        var row = values.rowGap || '0px';
        var column = values.columnGap || '0px';
        var styleValue = styleMatch[2] + ';--fx-legacy-row-gap:' + row + ';--fx-legacy-column-gap:' + column;
        tag = tag.replace(styleMatch[0], 'style=' + styleMatch[1] + styleValue + styleMatch[1]);
        var classes = 'fx-inline-flex-gap fx-inline-flex-' + (values.direction.indexOf('column') === 0 ? 'column' : values.direction.indexOf('row-reverse') === 0 ? 'row-reverse' : 'row');
        if (values.wrap !== 'nowrap')
            classes += ' fx-inline-flex-wrap';
        var classMatch = tag.match(/\bclass\s*=\s*(["'])([\s\S]*?)\1/i);
        if (classMatch) {
            var next = classMatch[2] + ' ' + classes;
            tag = tag.replace(classMatch[0], 'class=' + classMatch[1] + next + classMatch[1]);
        }
        else {
            tag = tag.replace(/\s*\/?>(?=$)/, function (end) { return ' class="' + classes + '"' + end; });
        }
        return tag;
    });
}
function rewriteHtml(html, relativePath) {
    // Point local scripts and styles at the compiled browser-compatible copies.
    html = html.replace(/<script\b([^>]*?)\bsrc\s*=\s*(["'])([^"']+)\2([^>]*)>/gi, function (whole, before, quote, url, after) {
        return '<script' + before + 'src=' + quote + rewriteScriptUrl(url) + quote + after + '>';
    });
    html = html.replace(/<link\b[^>]*>/gi, function (tag) {
        if (!/\brel\s*=\s*(["'])stylesheet\1/i.test(tag))
            return tag;
        return tag.replace(/\bhref\s*=\s*(["'])([^"']+)\1/i, function (whole, quote, url) {
            return 'href=' + quote + rewriteStyleUrl(url) + quote;
        });
    });
    // Inline style blocks also need selector, flex-gap and modern-value fallbacks.
    html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi, function (whole, attrs, css) {
        if (/\bdata-frnxup-legacy-css-built\b/i.test(attrs))
            return whole;
        return '<style' + attrs + ' data-frnxup-legacy-css-built="1">' + processCss(css, relativePath + ' inline style') + '</style>';
    });
    // Inline style attributes are not visible to the stylesheet PostCSS pass.
    html = annotateInlineFlexGap(html);
    // Transpile inline classic scripts too (several auth pages contained ?. syntax).
    html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, function (whole, attrs, body) {
        if (/\bsrc\s*=/.test(attrs) || !body.trim() || /\bdata-frnxup-legacy-js-built\b/i.test(attrs))
            return whole;
        if (/\btype\s*=\s*["'](?:application\/(?:ld\+)?json|importmap|text\/template)["']/i.test(attrs))
            return whole;
        var output = transpile(body, relativePath + ' inline script');
        return '<script' + attrs + ' data-frnxup-legacy-js-built="1">' + output + '</script>';
    });
    // Compatibility bootstrap must execute before the page's application scripts.
    if (!/frnxup-legacy-compat\.js/.test(html)) {
        var bootstrap = '<script src="/js/frnxup-legacy-compat.js?v=20261207-legacy-compat-v1"></script>\n';
        if (/<head\b[^>]*>/i.test(html))
            html = html.replace(/(<head\b[^>]*>)/i, '$1\n' + bootstrap);
        else
            html = '<head>\n' + bootstrap + '</head>\n' + html;
    }
    if (!/legacy-browser-compat\.css/.test(html)) {
        var stylesheet = '<link rel="stylesheet" href="/Css/legacy-browser-compat.css?v=20261207-legacy-compat-v1">\n';
        if (/<\/head>/i.test(html))
            html = html.replace(/<\/head>/i, stylesheet + '</head>');
        else
            html = stylesheet + html;
    }
    return html;
}
function splitTopLevel(value, delimiter) {
    var result = [];
    var current = '', depth = 0, quote = '', escaped = false;
    for (var i = 0; i < value.length; i += 1) {
        var ch = value.charAt(i);
        if (quote) {
            current += ch;
            if (escaped)
                escaped = false;
            else if (ch === '\\')
                escaped = true;
            else if (ch === quote)
                quote = '';
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            current += ch;
            continue;
        }
        if (ch === '(' || ch === '[')
            depth += 1;
        else if (ch === ')' || ch === ']')
            depth -= 1;
        if (ch === delimiter && depth === 0) {
            result.push(current.trim());
            current = '';
        }
        else
            current += ch;
    }
    if (current.trim())
        result.push(current.trim());
    return result;
}
function findPseudo(selector, names) {
    var quote = '', escaped = false;
    for (var i = 0; i < selector.length; i += 1) {
        var ch = selector.charAt(i);
        if (quote) {
            if (escaped)
                escaped = false;
            else if (ch === '\\')
                escaped = true;
            else if (ch === quote)
                quote = '';
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            continue;
        }
        if (ch !== ':')
            continue;
        for (var n = 0; n < names.length; n += 1) {
            var token = ':' + names[n] + '(';
            if (selector.slice(i, i + token.length).toLowerCase() !== token)
                continue;
            var depth = 1, end = i + token.length, innerQuote = '', innerEscaped = false;
            for (; end < selector.length; end += 1) {
                var c = selector.charAt(end);
                if (innerQuote) {
                    if (innerEscaped)
                        innerEscaped = false;
                    else if (c === '\\')
                        innerEscaped = true;
                    else if (c === innerQuote)
                        innerQuote = '';
                    continue;
                }
                if (c === '"' || c === "'") {
                    innerQuote = c;
                    continue;
                }
                if (c === '(')
                    depth += 1;
                else if (c === ')' && --depth === 0)
                    break;
            }
            if (depth === 0)
                return { start: i, end: end + 1, name: names[n], inner: selector.slice(i + token.length, end) };
        }
    }
    return null;
}
function expandIs(selector) {
    var match = findPseudo(selector, ['is', 'where']);
    if (!match)
        return [selector];
    var alternatives = splitTopLevel(match.inner, ',');
    var expanded = [];
    alternatives.forEach(function (alt) {
        var combined = selector.slice(0, match.start) + alt + selector.slice(match.end);
        expanded = expanded.concat(expandIs(combined));
    });
    return expanded;
}
function rewriteHas(selector) {
    return selector
        .replace(/:not\(\s*:has\(\s*img\s*\)\s*\)/gi, '.fx-no-child-img')
        .replace(/:has\(\s*\.fx-comments-sheet\s*\)/gi, '.fx-has-comments-sheet')
        .replace(/:has\(\s*input\s*:\s*checked\s*\)/gi, '.fx-input-checked');
}
function fallbackMath(value, prop) {
    var out = '', i = 0;
    while (i < value.length) {
        var names = ['clamp', 'min', 'max'];
        var found = null;
        for (var n = 0; n < names.length; n += 1) {
            if (value.slice(i, i + names[n].length + 1).toLowerCase() === names[n] + '(') {
                found = names[n];
                break;
            }
        }
        if (!found) {
            out += value.charAt(i);
            i += 1;
            continue;
        }
        var open = i + found.length, closeStart = open + 1;
        var depth = 1, end = closeStart, quote = '';
        for (; end < value.length; end += 1) {
            var ch = value.charAt(end);
            if (quote) {
                if (ch === quote && value.charAt(end - 1) !== '\\')
                    quote = '';
                continue;
            }
            if (ch === '"' || ch === "'") {
                quote = ch;
                continue;
            }
            if (ch === '(')
                depth += 1;
            else if (ch === ')' && --depth === 0)
                break;
        }
        if (depth !== 0) {
            out += value.charAt(i);
            i += 1;
            continue;
        }
        var args = splitTopLevel(value.slice(closeStart, end), ',');
        var chosen = args[0] || '';
        var property = String(prop || '').toLowerCase();
        if (found === 'max' && args.length > 1)
            chosen = args[args.length - 1];
        if (found === 'min' && args.length > 1) {
            if (property === 'min-width' || property === 'min-height') {
                chosen = '0px';
            }
            else if (property === 'width' || property === 'max-width') {
                var preferred = args.find(function (a) { return /%|vw|cqw|cqi/i.test(a); });
                chosen = preferred || args[0];
            }
            else if (/height/.test(property)) {
                var preferred = args.find(function (a) { return /vh|dvh|svh|lvh|cqh|cqb/i.test(a); });
                chosen = preferred || args[0];
            }
            else {
                chosen = args[0];
            }
        }
        if (found === 'clamp' && args.length > 1)
            chosen = args[0];
        chosen = fallbackMath(chosen, prop).trim();
        // CSS addition/subtraction outside calc() is invalid in older engines.
        if (/\s[+-]\s/.test(chosen) && !/^calc\(/i.test(chosen))
            chosen = 'calc(' + chosen + ')';
        out += chosen;
        i = end + 1;
    }
    return out;
}
function expandInsetValue(value) {
    var parts = splitSpace(value);
    if (!parts.length || parts.length > 4)
        return null;
    if (parts.length === 1)
        return [parts[0], parts[0], parts[0], parts[0]];
    if (parts.length === 2)
        return [parts[0], parts[1], parts[0], parts[1]];
    if (parts.length === 3)
        return [parts[0], parts[1], parts[2], parts[1]];
    return parts;
}
function fallbackForColorMix(decl) {
    var prop = decl.prop.toLowerCase();
    if (prop === 'background' || prop === 'background-color')
        return 'var(--surface-2, #F5F1F8)';
    if (prop === 'border-color')
        return 'var(--line, #E7DFEA)';
    if (prop === 'color')
        return 'var(--text, #2B1D34)';
    if (prop === 'box-shadow')
        return '0 0 0 3px rgba(149, 102, 179, .15)';
    if (prop === 'outline')
        return '2px solid rgba(149, 102, 179, .4)';
    if (prop === 'outline-color')
        return 'rgba(149, 102, 179, .4)';
    return 'var(--surface-2, #F5F1F8)';
}
function splitSpace(value) {
    var out = [];
    var current = '', depth = 0, quote = '';
    for (var i = 0; i < value.length; i += 1) {
        var ch = value.charAt(i);
        if (quote) {
            current += ch;
            if (ch === quote && value.charAt(i - 1) !== '\\')
                quote = '';
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            current += ch;
            continue;
        }
        if (ch === '(')
            depth += 1;
        else if (ch === ')')
            depth -= 1;
        if (/\s/.test(ch) && depth === 0) {
            if (current)
                out.push(current);
            current = '';
        }
        else
            current += ch;
    }
    if (current)
        out.push(current);
    return out;
}
function appendAtRuleContext(root, sourceRule, cssText) {
    var parsed = postcss.parse(cssText);
    var destination = root;
    var ancestors = [];
    var parent = sourceRule.parent;
    while (parent && parent.type !== 'root') {
        if (parent.type === 'atrule')
            ancestors.unshift(parent);
        parent = parent.parent;
    }
    ancestors.forEach(function (ancestor) {
        var match = destination.nodes && destination.nodes.find(function (node) {
            return node.type === 'atrule' && node.name === ancestor.name && node.params === ancestor.params;
        });
        if (!match) {
            match = postcss.atRule({ name: ancestor.name, params: ancestor.params });
            destination.append(match);
        }
        destination = match;
    });
    parsed.nodes.forEach(function (node) { destination.append(node); });
}
function addFlexGapFallbacks(root) {
    var additions = [];
    var sources = [];
    root.walkRules(function (rule) { sources.push(rule); });
    root.walkRules(function (rule) {
        if (!rule.nodes || !rule.nodes.some(function (node) { return node.type === 'decl' && node.prop === 'display' && /(?:^|-)flex/.test(node.value); }))
            return;
        var rowGap = '', columnGap = '', direction = 'row', wrap = false;
        rule.walkDecls(function (decl) {
            if (decl.prop === 'flex-direction')
                direction = decl.value;
            if (decl.prop === 'flex-wrap' && decl.value !== 'nowrap')
                wrap = true;
            if (decl.prop === 'gap') {
                var parts = splitSpace(decl.value);
                rowGap = parts[0] || '';
                columnGap = parts[1] || parts[0] || '';
            }
            if (decl.prop === 'row-gap')
                rowGap = decl.value;
            if (decl.prop === 'column-gap')
                columnGap = decl.value;
        });
        if ((!rowGap || rowGap === '0' || rowGap === '0px') && (!columnGap || columnGap === '0' || columnGap === '0px'))
            return;
        var selectors = splitTopLevel(rewriteHas(rule.selector), ',').reduce(function (all, s) { return all.concat(expandIs(s)); }, []);
        selectors.forEach(function (selector) {
            var declarations = [];
            if (wrap) {
                var childDecls = [];
                if (columnGap && columnGap !== '0' && columnGap !== '0px')
                    childDecls.push('margin-right:' + columnGap + ' !important');
                if (rowGap && rowGap !== '0' && rowGap !== '0px')
                    childDecls.push('margin-bottom:' + rowGap + ' !important');
                if (childDecls.length) {
                    additions.push({ source: rule, css: 'html.fx-no-flex-gap ' + selector + ' > *{' + childDecls.join(';') + '}' });
                    var containerDecls = [];
                    if (columnGap && columnGap !== '0' && columnGap !== '0px')
                        containerDecls.push('margin-right:calc(-1 * (' + columnGap + ')) !important');
                    if (rowGap && rowGap !== '0' && rowGap !== '0px')
                        containerDecls.push('margin-bottom:calc(-1 * (' + rowGap + ')) !important');
                    if (containerDecls.length)
                        additions.push({ source: rule, css: 'html.fx-no-flex-gap ' + selector + '{' + containerDecls.join(';') + '}' });
                }
            }
            else {
                if (direction.indexOf('column') === 0) {
                    if (rowGap && rowGap !== '0' && rowGap !== '0px')
                        declarations.push('margin-top:' + rowGap + ' !important');
                    if (columnGap && columnGap !== '0' && columnGap !== '0px')
                        declarations.push('margin-left:' + columnGap + ' !important');
                }
                else {
                    if (columnGap && columnGap !== '0' && columnGap !== '0px')
                        declarations.push('margin-left:' + columnGap + ' !important');
                    if (rowGap && rowGap !== '0' && rowGap !== '0px')
                        declarations.push('margin-top:' + rowGap + ' !important');
                }
                if (declarations.length)
                    additions.push({ source: rule, css: 'html.fx-no-flex-gap ' + selector + ' > * + *{' + declarations.join(';') + '}' });
            }
        });
    });
    additions.forEach(function (item) { appendAtRuleContext(root, item.source, item.css); });
}
function processCss(source, relativePath) {
    var root = postcss.parse(source, { from: relativePath });
    // Rewrite local CSS imports so the legacy page does not pull an unprocessed stylesheet.
    root.walkAtRules('import', function (rule) {
        rule.params = rule.params.replace(/((?:url\()?\s*[\"']?)([^\"'\s)]+\.css)(?=([\"']?\s*\)?|\?|#))/gi, function (whole, lead, url, tail) {
            return lead + rewriteStyleUrl(url) + tail;
        });
    });
    // Repair invalid font-scale-dependent media-query expressions.
    root.walkAtRules('media', function (rule) {
        rule.params = rule.params.replace(/(max|min)-width\s*:\s*calc\(\s*(\d+(?:\.\d+)?)px\s*\*\s*var\(\s*--fx-font-scale(?:\s*,\s*1)?\s*\)\s*\)/gi, '$1:$2px');
    });
    // Container queries are not understood by the selected legacy baseline.
    // This project uses one width-only container query; approximate it with the
    // viewport breakpoint so the compact dashboard layout still activates.
    root.walkAtRules('container', function (rule) {
        if (/^\s*\(/.test(rule.params))
            rule.name = 'media';
    });
    // Replace :has() with equivalent state classes maintained by the compatibility layer;
    // expand :is()/:where() selectors so older selector engines can parse them.
    root.walkRules(function (rule) {
        var parts = splitTopLevel(rewriteHas(rule.selector), ',');
        var expanded = [];
        parts.forEach(function (part) { expanded.push.apply(expanded, expandIs(part)); });
        rule.selector = expanded.join(', ');
    });
    // Insert safe declaration fallbacks before modern values. Modern browsers keep the
    // final declaration; older engines retain the fallback when the later value is invalid.
    root.walkDecls(function (decl) {
        var value = decl.value;
        if (/color-mix\(/i.test(value))
            decl.cloneBefore({ value: fallbackForColorMix(decl) });
        var fallback = value;
        if (/\b(?:min|max|clamp)\(/i.test(fallback))
            fallback = fallbackMath(fallback, decl.prop);
        // Older browsers use the traditional viewport units; preserve the rest of
        // the fallback expression after resolving min/max/clamp above.
        fallback = fallback.replace(/(?:dvh|svh|lvh)\b/gi, 'vh');
        // Container query units are a progressive enhancement; approximate them
        // with viewport units where the browser has no container-unit support.
        fallback = fallback.replace(/cqi\b/gi, 'vw').replace(/cqw\b/gi, 'vw').replace(/cqb\b/gi, 'vh').replace(/cqh\b/gi, 'vh');
        if (fallback !== value)
            decl.cloneBefore({ value: fallback });
        // The inset shorthand is newer than the selected baseline. Emit its four
        // physical sides so positioned elements keep their layout on older engines.
        if (decl.prop.toLowerCase() === 'inset') {
            var sides = expandInsetValue(value);
            if (sides) {
                decl.cloneBefore({ prop: 'top', value: sides[0] });
                decl.cloneBefore({ prop: 'right', value: sides[1] });
                decl.cloneBefore({ prop: 'bottom', value: sides[2] });
                decl.cloneBefore({ prop: 'left', value: sides[3] });
            }
        }
    });
    addFlexGapFallbacks(root);
    return postcss([autoprefixer({ overrideBrowserslist: BROWSERS, grid: false, flexbox: 'no-2009' })])
        .process(root, { from: relativePath, map: false }).css;
}
function main() {
    var jsFiles = listFiles('.js');
    var cssFiles = listFiles('.css');
    var htmlFiles = listFiles('.html');
    var jsBuilt = 0, cssBuilt = 0, htmlBuilt = 0, inlineBuilt = 0;
    jsFiles.forEach(function (file) {
        var rel = path.relative(ROOT, file).split(path.sep).join('/');
        var original = fs.readFileSync(file, 'utf8');
        var prepared = rewriteLegacyDynamicReferences(original, rel);
        var output = transpile(prepared, rel);
        var outputPath = file.replace(/\.js$/i, '.legacy.js');
        fs.writeFileSync(outputPath, output, 'utf8');
        jsBuilt += 1;
    });
    cssFiles.forEach(function (file) {
        var rel = path.relative(ROOT, file).split(path.sep).join('/');
        var output = processCss(fs.readFileSync(file, 'utf8'), rel);
        fs.writeFileSync(file.replace(/\.css$/i, '.legacy.css'), output, 'utf8');
        cssBuilt += 1;
    });
    htmlFiles.forEach(function (file) {
        var rel = path.relative(ROOT, file).split(path.sep).join('/');
        var oldHtml = fs.readFileSync(file, 'utf8');
        var nextHtml = rewriteHtml(oldHtml, rel);
        if (nextHtml !== oldHtml) {
            inlineBuilt += (oldHtml.match(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi) || []).length;
            fs.writeFileSync(file, nextHtml, 'utf8');
            htmlBuilt += 1;
        }
    });
    console.log('Frnxup legacy build complete.');
    console.log('JavaScript files compiled: ' + jsBuilt);
    console.log('CSS files processed: ' + cssBuilt);
    console.log('HTML files updated: ' + htmlBuilt);
    console.log('Inline script blocks reviewed: ' + inlineBuilt);
}
main();
