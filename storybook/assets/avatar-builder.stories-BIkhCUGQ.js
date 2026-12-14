import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{i as a,n as o,o as s,r as c}from"./human-traits-DRqSLp4R.js";import{n as l,t as u}from"./avatar-builder-cYwynePv.js";function d({initial:e,showState:t=!0}){let[n,r]=(0,f.useState)(e),[i,s]=(0,f.useState)(`happy`);return(0,p.jsxs)(`div`,{className:`w-full max-w-sm p-4`,children:[(0,p.jsx)(u,{traits:n,onChange:r,mood:i,onMoodChange:s}),t&&(0,p.jsxs)(`dl`,{className:`mt-4 rounded-xl bg-secondary p-3 text-xs text-tertiary`,"aria-label":`Saved values`,children:[(0,p.jsx)(`dt`,{className:`font-semibold`,children:`Code`}),(0,p.jsx)(`dd`,{"data-testid":`code`,className:`font-mono`,children:a(n)}),(0,p.jsx)(`dt`,{className:`mt-1 font-semibold`,children:`Traits`}),(0,p.jsx)(`dd`,{"data-testid":`traits`,className:`font-mono break-all`,children:JSON.stringify(n)}),(0,p.jsx)(`dt`,{className:`mt-1 font-semibold`,children:`Combinations`}),(0,p.jsx)(`dd`,{children:o().toLocaleString(`en`)})]})]})}var f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),s(),f=r(),l(),p=i(),t(),{expect:m,userEvent:h,within:g}=__STORYBOOK_MODULE_TEST__,_={title:`UI/AvatarBuilder`,component:u,args:{traits:c(`female`),mood:`calm`,onChange:()=>{},onMoodChange:()=>{}},parameters:{layout:`centered`}},v={render:()=>(0,p.jsx)(d,{initial:{...c(`female`),skin:`tone-8`,hairColor:`purple`,freckles:`heavy`}}),play:async({canvasElement:e})=>{let t=g(e),n=()=>t.getByTestId(`traits`).textContent??``;await h.click(t.getByRole(`tab`,{name:`Hair`}));let r=()=>t.getByRole(`radiogroup`,{name:`Hair style`});await m(g(r()).getByRole(`radio`,{name:`Curtain fringe`})).toBeInTheDocument(),await h.click(t.getByRole(`radio`,{name:`Medium`})),await m(g(r()).queryByRole(`radio`,{name:`Curtain fringe`})).toBeNull(),await h.click(g(r()).getByRole(`radio`,{name:`Curly`})),await h.click(t.getByRole(`radio`,{name:`Blue`})),await h.click(t.getByRole(`tab`,{name:`Face`})),await h.click(t.getByRole(`radio`,{name:`Skin tone 9`})),await h.click(t.getByRole(`radio`,{name:`Full beard`}));let i=t.getByRole(`radiogroup`,{name:`Facial hair colour`});await m(g(i).getByRole(`radio`,{name:`Same as hair`})).toBeChecked(),await h.click(g(i).getByRole(`radio`,{name:`Grey`})),await h.click(t.getByRole(`tab`,{name:`Eyes`}));let a=[...t.getByRole(`radiogroup`,{name:`Eye shape`}).querySelectorAll(`svg:not([aria-hidden])`)].map(e=>e.innerHTML);await m(a).toHaveLength(8),await m(new Set(a).size).toBe(8),await h.click(t.getByRole(`radio`,{name:`Monolid eyes`})),await h.click(t.getByRole(`radio`,{name:`Green eyes`})),await h.click(t.getByRole(`radio`,{name:`Thick brows`}));for(let e of[`"hair":"curly"`,`"hairColor":"blue"`,`"skin":"tone-9"`,`"eyes":"monolid"`,`"eyeColor":"green"`,`"brows":"thick"`,`"facialHair":"beard"`,`"facialHairColor":"grey"`,`"freckles":"heavy"`])await m(n()).toContain(e);await h.click(t.getByRole(`tab`,{name:`Look`})),await h.click(t.getByRole(`radio`,{name:`Masculine`}));for(let e of[`"gender":"male"`,`"skin":"tone-9"`,`"hairColor":"blue"`,`"hair":"${c(`male`).hair}"`])await m(n()).toContain(e);let o=t.getByTestId(`code`).textContent;for(let e=0;e<5&&t.getByTestId(`code`).textContent===o;e+=1)await h.click(t.getByRole(`button`,{name:`Surprise me`}));await m(t.getByTestId(`code`).textContent).not.toBe(o),await h.click(t.getByRole(`radio`,{name:`Irritable`})),await m(t.getByRole(`radio`,{name:`Irritable`})).toBeChecked(),t.getByRole(`tab`,{name:`Hair`}).focus(),await h.keyboard(`{ArrowRight}`),await m(t.getByRole(`tab`,{name:`Face`})).toHaveAttribute(`aria-selected`,`true`)}},y={render:()=>(0,p.jsx)(`div`,{"data-testid":`phone`,style:{width:320},className:`bg-secondary`,children:(0,p.jsx)(d,{initial:c(`non-binary`),showState:!1})}),play:async({canvasElement:e})=>{let t=g(e).getByTestId(`phone`).getBoundingClientRect(),n=[...e.querySelectorAll(`[data-testid=phone] *`)].filter(e=>{let n=e.getBoundingClientRect();return n.width>0&&(n.right>t.right+.5||n.left<t.left-.5)}).map(e=>`${e.tagName.toLowerCase()}.${e.className}`.slice(0,60));await m(n).toEqual([])}},b=[`Interactive`,`SmallPhone`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => (
    <Demo
      initial={{
        ...defaultHumanTraits("female"),
        skin: "tone-8",
        hairColor: "purple",
        freckles: "heavy",
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const traits = () => canvas.getByTestId("traits").textContent ?? "";

    await userEvent.click(canvas.getByRole("tab", { name: "Hair" }));
    // The styles are grouped by length. The group of the current style (long) is open, so open medium to find curly.
    const styles = () => canvas.getByRole("radiogroup", { name: "Hair style" });
    await expect(
      within(styles()).getByRole("radio", { name: "Curtain fringe" }),
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "Medium" }));
    await expect(within(styles()).queryByRole("radio", { name: "Curtain fringe" })).toBeNull();
    await userEvent.click(within(styles()).getByRole("radio", { name: "Curly" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Blue" }));
    await userEvent.click(canvas.getByRole("tab", { name: "Face" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Skin tone 9" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Full beard" }));
    // Facial hair starts as "same as hair" and can take a colour of its own.
    const beardColour = canvas.getByRole("radiogroup", { name: "Facial hair colour" });
    await expect(within(beardColour).getByRole("radio", { name: "Same as hair" })).toBeChecked();
    await userEvent.click(within(beardColour).getByRole("radio", { name: "Grey" }));

    await userEvent.click(canvas.getByRole("tab", { name: "Eyes" }));
    const group = canvas.getByRole("radiogroup", { name: "Eye shape" });
    const drawings = [...group.querySelectorAll("svg:not([aria-hidden])")].map(
      (svg) => svg.innerHTML,
    );
    await expect(drawings).toHaveLength(8);
    await expect(new Set(drawings).size).toBe(8);
    await userEvent.click(canvas.getByRole("radio", { name: "Monolid eyes" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Green eyes" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Thick brows" }));

    for (const part of [
      '"hair":"curly"',
      '"hairColor":"blue"',
      '"skin":"tone-9"',
      '"eyes":"monolid"',
      '"eyeColor":"green"',
      '"brows":"thick"',
      '"facialHair":"beard"',
      '"facialHairColor":"grey"',
      '"freckles":"heavy"',
    ]) {
      await expect(traits()).toContain(part);
    }

    // A look only sets the hairstyle: skin, colour, freckles and eyes stay.
    await userEvent.click(canvas.getByRole("tab", { name: "Look" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Masculine" }));
    for (const part of [
      '"gender":"male"',
      '"skin":"tone-9"',
      '"hairColor":"blue"',
      \`"hair":"\${defaultHumanTraits("male").hair}"\`,
    ]) {
      await expect(traits()).toContain(part);
    }

    // The dice change the face. A random pick can rarely equal the current face, so roll until it differs.
    const before = canvas.getByTestId("code").textContent;
    for (let i = 0; i < 5 && canvas.getByTestId("code").textContent === before; i += 1) {
      await userEvent.click(canvas.getByRole("button", { name: "Surprise me" }));
    }
    await expect(canvas.getByTestId("code").textContent).not.toBe(before);

    await userEvent.click(canvas.getByRole("radio", { name: "Irritable" }));
    await expect(canvas.getByRole("radio", { name: "Irritable" })).toBeChecked();

    // Arrow keys move between tabs.
    canvas.getByRole("tab", { name: "Hair" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Face" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
}`,...v.parameters?.docs?.source},description:{story:`Use it: open a tab (icons, left to right: hair, face, eyes, look), pick, or roll the
dice. The test walks every tab, checks that the eight eye shapes are drawn differently, that a look keeps
what is personal, and that the keyboard and mood picker work.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div data-testid="phone" style={{ width: 320 }} className="bg-secondary">
      <Demo initial={defaultHumanTraits("non-binary")} showState={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId("phone").getBoundingClientRect();
    const outside = [...canvasElement.querySelectorAll<HTMLElement>("[data-testid=phone] *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > box.right + 0.5 || r.left < box.left - 0.5);
      })
      .map((el) => \`\${el.tagName.toLowerCase()}.\${el.className}\`.slice(0, 60));
    await expect(outside).toEqual([]);
  },
}`,...y.parameters?.docs?.source},description:{story:`The narrowest phone we design for is 320 pixels wide. This draws the builder in a 320 pixel box with
16 pixels of padding, then checks that no element sticks out past the box on either side. It measures
the layout itself, so it does not depend on the browser window being narrow.`,...y.parameters?.docs?.description}}}})))()}x();export{v as Interactive,y as SmallPhone,b as __namedExportsOrder,_ as default};