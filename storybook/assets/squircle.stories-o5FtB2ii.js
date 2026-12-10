import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{a as i,r as a}from"./human-traits-CwxU93kk.js";import{n as o,t as s}from"./avatar-CeMmIXcb.js";import{n as c,t as l}from"./button-xs_Qz9pn.js";import{n as u,t as d}from"./icon-button-C1KFcuIQ.js";import{n as f,t as p}from"./friend-strip-ButOK761.js";import{n as m,t as h}from"./surface-CThv8Jqu.js";import{n as g,t as _}from"./mood-picker-D0kBMNjf.js";var v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{n(),c(),i(),o(),f(),u(),g(),m(),v=r(),t(),{expect:y}=__STORYBOOK_MODULE_TEST__,b=[`corner-top-left-shape`,`corner-top-right-shape`,`corner-bottom-right-shape`,`corner-bottom-left-shape`],x=[`border-top-left-radius`,`border-top-right-radius`,`border-bottom-right-radius`,`border-bottom-left-radius`],S=`superellipse(2)`,C={title:`UI/Squircle corners`,parameters:{layout:`centered`}},w=a(`female`),T={render:()=>(0,v.jsxs)(`div`,{className:`flex w-96 flex-col gap-4 p-4`,children:[(0,v.jsx)(h,{"aria-label":`A surface`,children:(0,v.jsx)(`div`,{className:`surface-inner bg-secondary p-3 text-sm text-secondary`,children:`A surface and its inner corner`})}),(0,v.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,v.jsx)(l,{children:`An Untitled UI button`}),(0,v.jsx)(d,{icon:`plus`,label:`Add`}),(0,v.jsx)(d,{icon:`check`,label:`Confirm`,variant:`solid`})]}),(0,v.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,v.jsx)(s,{avatar:{class:`human`,traits:w},mood:`happy`,size:72,online:!0}),(0,v.jsx)(`div`,{className:`size-14 rounded-2xl bg-brand-solid`,"aria-hidden":`true`}),(0,v.jsx)(`div`,{className:`h-8 w-20 rounded-full bg-tertiary`,"aria-hidden":`true`}),(0,v.jsx)(`div`,{"data-testid":`full`,className:`size-14 rounded-full bg-brand-solid`,"aria-hidden":`true`})]}),(0,v.jsx)(_,{avatar:{class:`human`,traits:w},value:`calm`,onChange:()=>{}}),(0,v.jsx)(p,{nowMs:18e11,friends:[{id:`a`,identity:{displayName:`Dev`,avatar:{class:`human`,traits:w}},presence:null}]})]}),play:async({canvasElement:e})=>{let t=[],n=0;for(let r of e.querySelectorAll(`*`)){let e=getComputedStyle(r);if(x.some(t=>Number.parseFloat(e.getPropertyValue(t))>0)){n+=1;for(let n of b)e.getPropertyValue(n)!==S&&t.push(`${r.tagName.toLowerCase()}.${String(r.className).slice(0,40)} ${n}=${e.getPropertyValue(n)}`)}}await y(n).toBeGreaterThan(10);let r=e.querySelector(`[data-testid=full]`);await y(getComputedStyle(r).getPropertyValue(`corner-top-left-shape`)).toBe(S),await y(t).toEqual([])}},E=[`Squircle`],T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div className="flex w-96 flex-col gap-4 p-4">
      <Surface aria-label="A surface">
        <div className="surface-inner bg-secondary p-3 text-sm text-secondary">
          A surface and its inner corner
        </div>
      </Surface>
      <div className="flex items-center gap-3">
        <Button>An Untitled UI button</Button>
        <IconButton icon="plus" label="Add" />
        <IconButton icon="check" label="Confirm" variant="solid" />
      </div>
      <div className="flex items-center gap-3">
        <Avatar avatar={{ class: "human", traits }} mood="happy" size={72} online />
        <div className="size-14 rounded-2xl bg-brand-solid" aria-hidden="true" />
        <div className="h-8 w-20 rounded-full bg-tertiary" aria-hidden="true" />
        <div
          data-testid="full"
          className="size-14 rounded-full bg-brand-solid"
          aria-hidden="true"
        />
      </div>
      <MoodPicker avatar={{ class: "human", traits }} value="calm" onChange={() => {}} />
      <FriendStrip
        nowMs={1_800_000_000_000}
        friends={[
          {
            id: "a",
            identity: { displayName: "Dev", avatar: { class: "human", traits } },
            presence: null,
          },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const wrong: string[] = [];
    let rounded = 0;
    for (const el of canvasElement.querySelectorAll<HTMLElement>("*")) {
      const style = getComputedStyle(el);
      const hasRadius = RADII.some((name) => Number.parseFloat(style.getPropertyValue(name)) > 0);
      if (!hasRadius) continue;
      rounded += 1;
      for (const corner of CORNERS) {
        if (style.getPropertyValue(corner) !== SQUIRCLE) {
          wrong.push(
            \`\${el.tagName.toLowerCase()}.\${String(el.className).slice(0, 40)} \${corner}=\${style.getPropertyValue(corner)}\`,
          );
        }
      }
    }
    await expect(rounded).toBeGreaterThan(10);
    const full = canvasElement.querySelector<HTMLElement>("[data-testid=full]")!;
    await expect(getComputedStyle(full).getPropertyValue("corner-top-left-shape")).toBe(SQUIRCLE);
    await expect(wrong).toEqual([]);
  },
}`,...T.parameters?.docs?.source},description:{story:`Rounded things from our own components and from Untitled UI, side by side. The test then looks at every
box in the canvas that has any radius and fails if one of its corners is not a squircle. It fails if the
base rule in brand.css goes missing, and it also catches a component that overrides it. \`rounded-full\`
counts too: the avatar and the dots follow the same rule.`,...T.parameters?.docs?.description}}}})))()}D();export{T as Squircle,E as __namedExportsOrder,C as default};