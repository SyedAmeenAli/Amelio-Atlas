// Starting points for a plan. Written as Markdown: a line in {braces} is a prompt that shows while the line is empty and is never exported.
// No example data and no dates: the prompts say what to write, and you write it.
import {Block,Col,Plan,Task,blankPlan,blk,mkTask} from './planner';
import {mdToBlocks} from './plannerText';
import {MONTHS,longDay,parseQuick,weekStart} from './plannerDates';
export type PTpl={id:string;name:string;what:string;use:string;title?:(day:string)=>string;body:string;tasks:string[];cols?:string[]};
export const PLAN_TPL:PTpl[]=[
 {id:'brief',name:'Design brief',what:'Goal, people, scope and what done means',use:'Before any design work starts',body:`## The problem
{In one or two sentences: what is not working today, and for whom?}
## The goal
{What should be different when this is finished? Name one thing you could measure.}
## Who it is for
{Describe the main person. What are they trying to do, where are they, what gets in the way?}
## What must be in it
- {Something that has to be there on day one}
- {Another must-have}
## What is not part of this
- {Say it now, so nobody expects it later}
## Limits
{Budget, technology, brand rules, legal needs, languages, accessibility level}
## What already exists
{Links to research, the old version, brand files, analytics}
## How we decide
{Who gives feedback, who has the final say, and how many rounds are included?}
> [!NOTE]
> Read the brief back to the client in your own words. If they correct you, update it before you design.`,
  tasks:['Ask the client the open questions !high 1h','Collect existing brand files and data 1h','Write the first version of the brief !high 2h','Agree on scope and number of rounds !high 30m','Get a written yes on the brief !high']},
 {id:'brand',name:'Brand identity project',what:'From strategy and logo to a brand guide',use:'A new brand or a redesign',body:`## The brand in one line
{We help ___ to ___ by ___.}
## Personality
{Three words it should feel like, and three it must never feel like}
## Audience and rivals
{Who chooses this brand, and who else are they looking at? What do the rivals all do the same?}
## Where the brand will live
- {Smallest use: app icon, favicon, stamp}
- {Largest use: sign, vehicle, wall}
- {Most common use: social post, invoice, packaging}
## Directions to explore
1. {Direction one: the idea in a sentence}
2. {Direction two: a clearly different idea}
3. {Direction three: the brave one}
## Decision log
{Write what was chosen and why. You will need it when someone asks in a month.}`,
  tasks:['Brand questionnaire with the client #strategy !high 1h','Look at five rivals and note what they share #strategy 2h','Moodboard per direction #explore 3h','Logo sketches on paper, at least 30 #logo !high 4h','Draw the best three as vectors #logo 6h','Test the logo at 16 px and in one colour #logo !high 1h','Choose the colour palette and check contrast #colour 2h','Choose the typefaces and check the licences #type 2h','Mockups for real uses #present 4h','Present the directions #present !high 1h','Brand guide with do and do not #deliver 6h','Export and name the final files #deliver !high 2h']},
 {id:'product',name:'Website or app project',what:'Structure, screens, states, testing, handover',use:'Any product with more than a few screens',body:`## What people come here to do
1. {The most important job}
2. {The second one}
## Pages or screens
- {Name each one and give it a single purpose}
## Main flow
{Write it as steps: opens the app, sees ___, taps ___, gets ___}
## Content we need
{Who writes the words? Who supplies pictures? What is missing?}
## States to design
- [ ] Empty: nothing here yet
- [ ] Loading
- [ ] Error, with a way out
- [ ] Very long text and very short text
- [ ] No permission or signed out
## Technical notes
{Platform, framework, component library, breakpoints, browser support}
## Open questions
- {Question, and who can answer it}`,
  tasks:['List every screen and its purpose #structure !high 2h','Sketch the main flow #structure !high 2h','Wireframes for phone size first #wireframe !high 6h','Click-through prototype #prototype 3h','Test with five people #test !high 4h','Visual design of the key screens #ui 8h','Design empty, loading and error states #ui 3h','Check contrast, focus and tap sizes #access !high 2h','Component sheet with sizes and tokens #handover 4h','Go through the handover with the developer #handover 1h','Review the built version against the design #handover !high 2h']},
 {id:'research',name:'UX research plan',what:'Questions, method, people, script, findings',use:'Interviews, usability tests, surveys',body:`## What we need to learn
{Finish this sentence: after this research we can decide whether ___}
## Research questions
1. {A question about what people do, not about what they would like}
2. {Another one}
## Method and why
{Interview, usability test, diary, survey, card sort. Why does it fit the question?}
## Who to talk to
{Who counts, who does not, and how many? Five to eight is enough for most interviews.}
## Script
### Warm up
{Tell me about the last time you ___}
### Main part
{Ask them to show you. Stay quiet. Ask why, then why again.}
### Close
{Is there anything I should have asked?}
## Consent and privacy
{What is recorded, who sees it, when is it deleted?}
## Findings
> {What someone said, in their own words}
## What we will do about it
- {Finding, then the change it leads to}`,
  tasks:['Write the research questions !high 1h','Write the script and test it on a colleague !high 2h','Find and invite participants !high 2h','Prepare the consent form 30m','Run the sessions !high 5h','Sort the notes into themes 3h','Share the findings on one page !high 2h','Turn findings into tasks 1h'],cols:['To do','Doing','Waiting for people','Done']},
 {id:'week',name:'Weekly plan',what:'Three results, your days, and a look back',use:'Every Monday, ten minutes',title:d=>{const m=weekStart(d);return`Week of ${+m.slice(8)} ${MONTHS[+m.slice(5,7)-1]}`},body:`## Three results that make this a good week
- [ ] {The one that matters most}
- [ ] {The second}
- [ ] {The third}
## Meetings and fixed times
{What is already taken? Plan the deep work around it.}
## Monday
{One main thing}
## Tuesday
{One main thing}
## Wednesday
{One main thing}
## Thursday
{One main thing}
## Friday
{Finish, tidy, send}
## Can wait
- {Not this week, but do not forget}
## Look back
{What went well? What took longer than planned? What will you change next week?}`,tasks:[]},
 {id:'critique',name:'Design critique',what:'Goal first, then what works and what to change',use:'Reviewing your own work or a colleague’s',body:`## What we are looking at
{Name of the design, version, and how finished it is}
## What it should achieve
{The goal, the person, the most important action}
## What kind of feedback helps now
{Idea, structure, visuals or details? Say what is already fixed.}
## First five seconds
{Look away, look back. What do you see first, second, third? Is that the right order?}
## What works, and why
- {Name the thing and the effect it has}
## What gets in the way
- {Describe the problem, not your solution: people may miss ___ because ___}
## Check quickly
- [ ] Clear order: size, weight, space
- [ ] Text contrast is at least 4.5 to 1
- [ ] Same things look the same
- [ ] Spacing follows one scale
- [ ] Works with long text and on a phone
- [ ] Works by keyboard
## Decisions
- {What changes, and who does it. Use “Make task” on a line to plan it.}`,tasks:[]},
 {id:'meeting',name:'Meeting notes',what:'Agenda, decisions and next steps',use:'Calls and client meetings',title:d=>'Meeting, '+longDay(d).replace(/^\w+ /,''),body:`{Who is here?}
## What we want to leave with
{One decision or answer}
## Agenda
1. {First topic}
2. {Second topic}
## Notes
{Short lines are enough}
## Decisions
- {What was decided, and by whom}
## Next steps
- [ ] {What, who, by when. Use “Make task” to give it a date.}
## Not solved yet
- {Question to bring back next time}`,tasks:[]},
 {id:'reel',name:'Content and reel plan',what:'Ideas to posted: hook, shots, caption',use:'Reels, carousels, case study posts',body:`## Who it is for and what they get
{After watching, they can ___}
## Hook, the first two seconds
{Show the result or name the problem. Write three versions and pick one.}
## Shots
1. {What we see, how long}
2. {Next shot}
3. {Final result, held long enough to read}
## Words on screen
{Large, short, away from the edges where the app puts its buttons}
## Voice or sound
{Voice over, music and its licence, or silent with captions}
## Caption
{First line works on its own. Then one useful detail. Then one question.}
## Credit
{Name the people, fonts, tools and references you used}
## After posting
{What did people save, share or ask? What will you try next?}`,
  tasks:['Collect ten ideas #ideas 1h','Write three hooks for the best idea !high 30m','Record the screen or film the shots !high 2h','Edit to under 30 seconds 2h','Add captions and check they are readable 30m','Cover image 30m','Write the caption and credits 30m','Post and answer the first comments !high 30m'],cols:['Ideas','Script','Making','Ready','Posted']},
 {id:'launch',name:'Launch checklist',what:'Everything to check before it goes live',use:'The last week before a launch',body:`## What goes live
{Name, address, and what counts as launched}
## If something breaks
{Who do you call, and how do you go back to the old version?}
## Words
- [ ] Spelling and names checked by someone else
- [ ] No placeholder text or pictures left
- [ ] Legal pages, prices and contact details are right
## Look and feel
- [ ] Phone, tablet and wide screen
- [ ] Dark mode, if there is one
- [ ] Favicon and sharing image
- [ ] Empty, error and “not found” pages
## Everyone can use it
- [ ] Whole site works by keyboard
- [ ] Contrast and text size
- [ ] Pictures have descriptions
- [ ] Moves less when reduced motion is on
## Technical
- [ ] Forms really send
- [ ] Page titles and descriptions
- [ ] Fast on a slow phone connection
- [ ] Old addresses lead to the new ones
- [ ] Backup made
## After launch
{What will you look at on day one, after a week, after a month?}`,
  tasks:['Full check on a real phone !high 1h','Ask someone new to try the main task !high 1h','Fix what they stumble on !high 3h','Prepare the announcement 1h','Go live !high','Check everything again right after launch !high 30m']},
 {id:'daily',name:'Daily note',what:'One focus, a few tasks, a line at the end',use:'Every morning',title:d=>longDay(d),body:`## Today’s one thing
{If only this gets done, the day was good}
## Also
- [ ] {Small task}
- [ ] {Small task}
## Notes
{Anything: thoughts, sizes, links, colours}
## Seen and liked
{Something that caught your eye, and why it works}
## End of day
{What moved forward? What is first tomorrow?}`,tasks:[]}];
const hint=(b:Block):Block=>{const m=b.text.match(/^\{(.+)\}$/s);return m?{...b,text:'',hint:m[1]}:b};
export function fromTemplate(t:PTpl,day:string):Plan{
 const cols:Col[]|null=t.cols?t.cols.map((n,i)=>({id:'c'+i,name:n,...(i===t.cols!.length-1?{done:true}:{})})):null;const p:Plan={...blankPlan(t.title?t.title(day):t.name),tpl:t.id,blocks:mdToBlocks(t.body).map(hint)};if(cols)p.cols=cols;
 if(!p.blocks.length)p.blocks=[blk('p')];p.tasks=t.tasks.map((s):Task=>{const q=parseQuick(s,day);return mkTask(p,{title:q.title,prio:q.prio,tags:q.tags,...(q.est?{est:q.est}:{})})});return p}
