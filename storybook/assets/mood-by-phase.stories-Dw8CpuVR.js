import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./mood-by-phase-DiOaKaG1.js";var s,c,l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),s=r(),a(),c=i(),t(),{expect:l,fn:u,userEvent:d,waitFor:f,within:p}=__STORYBOOK_MODULE_TEST__,m={share:{happy:0,calm:0,energetic:0,low:0,irritable:0},cycles:0,entries:0},h=(e,t,n)=>({share:e,cycles:t,entries:n}),g={menstrual:h({happy:.1,calm:.2,energetic:0,low:.5,irritable:.2},4,16),follicular:h({happy:.4,calm:.3,energetic:.3,low:0,irritable:0},4,20),fertile:h({happy:.5,calm:.1,energetic:.4,low:0,irritable:0},4,12),"early-luteal":h({happy:.2,calm:.6,energetic:0,low:.1,irritable:.1},2,5),"late-luteal":h({happy:0,calm:.2,energetic:0,low:.4,irritable:.4},4,14)},_={title:`Insights/MoodByPhase`,component:o,args:{profile:g,asTable:!1,onAsTable:u()},render:function(e){let[t,n]=(0,s.useState)(e.asTable);return(0,c.jsx)(o,{...e,asTable:t,onAsTable:n})},decorators:[e=>(0,c.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,c.jsx)(e,{})})]},v={play:async({canvasElement:e})=>{let t=p(e);await l(t.queryByText(/Low 50%/)).toBeNull();let n=t.getAllByRole(`button`,{name:/^Low 50%$/})[0];await d.hover(n),await f(()=>l(p(document.body).getByText(/Low 50%/,{selector:`[data-slot="tooltip"]`})).toBeVisible()),await d.unhover(n),await l(t.queryByText(/Low 50%/)).toBeNull();let r=t.getAllByRole(`button`,{name:/%$/})[1];r.focus(),await f(()=>l(p(document.body).getByText(/\d+%/,{selector:`[data-slot="tooltip"]`})).toBeVisible()),r.blur(),await f(()=>l(p(document.body).queryByText(/\d+%/,{selector:`[data-slot="tooltip"]`})).toBeNull()),await l(t.getAllByText(`Not enough logs yet`)).toHaveLength(1),await d.click(t.getByRole(`checkbox`,{name:`Show as a table`}));let i=t.getByRole(`table`,{name:`Period`});await l(p(i).getAllByRole(`row`)).toHaveLength(5),await l(p(i).getByRole(`row`,{name:/Low 50%/})).toBeVisible(),await l(t.getAllByRole(`table`)).toHaveLength(5)}},y={args:{profile:{menstrual:m,follicular:m,fertile:m,"early-luteal":m,"late-luteal":m}},play:async({canvasElement:e})=>{await l(p(e).getByText(/Pick how you feel on Today/)).toBeVisible()}},b=[`Default`,`Variants`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The bars carry no numbers. A part says its share when it is hovered, focused or tapped.
    await expect(canvas.queryByText(/Low 50%/)).toBeNull();
    const low = canvas.getAllByRole("button", { name: /^Low 50%$/ })[0]!;
    await userEvent.hover(low);
    await waitFor(() =>
      expect(
        within(document.body).getByText(/Low 50%/, { selector: '[data-slot="tooltip"]' }),
      ).toBeVisible(),
    );
    await userEvent.unhover(low);
    await expect(canvas.queryByText(/Low 50%/)).toBeNull();
    // The keyboard gets the same words from focus.
    const second = canvas.getAllByRole("button", { name: /%$/ })[1]!;
    second.focus();
    await waitFor(() =>
      expect(
        within(document.body).getByText(/\\d+%/, { selector: '[data-slot="tooltip"]' }),
      ).toBeVisible(),
    );
    second.blur();
    await waitFor(() =>
      expect(
        within(document.body).queryByText(/\\d+%/, { selector: '[data-slot="tooltip"]' }),
      ).toBeNull(),
    );
    await expect(canvas.getAllByText("Not enough logs yet")).toHaveLength(1);

    await userEvent.click(canvas.getByRole("checkbox", { name: "Show as a table" }));
    const menstrual = canvas.getByRole("table", { name: "Period" });
    await expect(within(menstrual).getAllByRole("row")).toHaveLength(5);
    await expect(within(menstrual).getByRole("row", { name: /Low 50%/ })).toBeVisible();
    await expect(canvas.getAllByRole("table")).toHaveLength(5);
  },
}`,...v.parameters?.docs?.source},description:{story:`A bar for each part of the cycle, with every share written under it, and a table. A part with logs
in fewer than three cycles says "Not enough logs yet" instead of drawing a guess.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    profile: {
      menstrual: none,
      follicular: none,
      fertile: none,
      "early-luteal": none,
      "late-luteal": none,
    },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Pick how you feel on Today/)).toBeVisible();
  },
}`,...y.parameters?.docs?.source},description:{story:`With no mood logged at all, it explains how to start.`,...y.parameters?.docs?.description}}}})))()}x();export{v as Default,y as Variants,b as __namedExportsOrder,_ as default};