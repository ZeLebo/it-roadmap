import {EditorState} from '@codemirror/state';
import {EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection} from '@codemirror/view';
import {defaultKeymap, history, historyKeymap, indentWithTab} from '@codemirror/commands';
import {python} from '@codemirror/lang-python';
import {HighlightStyle, syntaxHighlighting, indentOnInput, indentUnit, bracketMatching} from '@codemirror/language';
import {tags} from '@lezer/highlight';

const style=HighlightStyle.define([
  {tag:[tags.keyword,tags.controlKeyword,tags.definitionKeyword,tags.moduleKeyword,tags.operatorKeyword],class:'py-keyword'},
  {tag:[tags.string,tags.special(tags.string),tags.character,tags.regexp],class:'py-string'},
  {tag:[tags.number,tags.bool,tags.null],class:'py-number'},
  {tag:[tags.comment,tags.lineComment,tags.blockComment],class:'py-comment'},
  {tag:[tags.function(tags.definition(tags.variableName)),tags.function(tags.variableName),tags.function(tags.propertyName)],class:'py-function'},
  {tag:[tags.typeName,tags.className,tags.standard(tags.variableName)],class:'py-type'},
  {tag:[tags.operator,tags.punctuation,tags.bracket],class:'py-operator'}
]);
export function createPythonEditor(parent, value, onRun){
  const view=new EditorView({
    parent,
    state:EditorState.create({
      doc:value,
      extensions:[
        lineNumbers(),highlightActiveLine(),drawSelection(),history(),python(),
        syntaxHighlighting(style),indentOnInput(),indentUnit.of('    '),
        EditorState.tabSize.of(4),bracketMatching(),
        EditorView.contentAttributes.of({'aria-label':'Код Python','spellcheck':'false','autocapitalize':'off','autocomplete':'off'}),
        keymap.of([{key:'Mod-Enter',run:()=>{onRun();return true;}},indentWithTab,...defaultKeymap,...historyKeymap])
      ]
    })
  });
  return {
    get value(){return view.state.doc.toString()},
    set value(text){view.dispatch({changes:{from:0,to:view.state.doc.length,insert:text},selection:{anchor:0}})},
    focus(){view.focus()},
    destroy(){view.destroy()}
  };
}
