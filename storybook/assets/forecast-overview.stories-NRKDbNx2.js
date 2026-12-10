import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./predict-next-3bDqaj7m.js";import{n as o,t as s}from"./default-profile-XPGroHIh.js";import{n as c,t as l}from"./forecast-overview-DmFVRxhx.js";function u(e,t={}){return i({starts:t.starts??g,notes:t.notes??{},profile:{...s(),mode:t.mode??`normal`},today:e})}var d,f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{n(),o(),a(),c(),d=r(),t(),{expect:f,fn:p,userEvent:m,within:h}=__STORYBOOK_MODULE_TEST__,g=[{date:`2026-09-10`,periodDays:5},{date:`2026-10-08`,periodDays:5},{date:`2026-11-05`,periodDays:5}],_=[{label:`A period was due and not logged`,forecast:u(`2026-12-09`)},{label:`She says it has not started`,forecast:u(`2026-12-09`,{notes:{"2026-12-03":`not-started`}})},{label:`May have gone unlogged`,forecast:u(`2027-01-30`,{notes:{"2026-12-03":`not-started`}})},{label:`Nothing logged yet`,forecast:u(`2026-12-09`,{starts:[]})},{label:`Paused`,forecast:u(`2026-12-09`,{mode:`pregnant`})}],v={title:`Today/ForecastOverview`,component:l,args:{forecast:u(`2026-11-12`),onLog:p(),onConfirmStart:p(),onNotStarted:p()},decorators:[e=>(0,d.jsx)(`div`,{className:`mx-auto max-w-md p-4`,children:(0,d.jsx)(e,{})})]},y={play:async({canvasElement:e})=>{let t=h(e);await f(t.getByText(/days to your period/)).toBeVisible(),await f(t.getByText(/Cycle day 8 of about/)).toBeVisible(),await f(t.getAllByText(`Next period`)).toHaveLength(2),await f(t.getByText(`Last period`)).toBeVisible(),await f(t.getByText(`Today`)).toBeVisible();let n=t.getByRole(`button`,{name:`Forecast: Rough guess`});await m.hover(n),await f(await h(document.body).findByRole(`tooltip`)).toHaveTextContent(/not much history yet/),await m.unhover(n),await f(h(document.body).queryByRole(`tooltip`)).toBeNull(),await m.click(t.getByText(`Why this?`)),await f(t.getByText(/ranges are wide/)).toBeVisible()}},b={render:e=>(0,d.jsx)(`div`,{className:`flex flex-col gap-6`,children:_.map(({label:t,forecast:n})=>(0,d.jsx)(l,{...e,label:t,forecast:n},t))}),play:async({canvasElement:e,args:t})=>{let n=h(e);await f(n.getByText(/Did your period start around/)).toBeVisible(),await m.click(n.getByRole(`button`,{name:`Yes, it started`})),await f(t.onConfirmStart).toHaveBeenCalledWith(`2026-12-03`),await m.click(n.getByRole(`button`,{name:`Not yet`})),await f(t.onNotStarted).toHaveBeenCalledWith(`2026-12-03`),await f(n.getByText(`Period 6 days late`)).toBeVisible(),await f(n.getByText(`Did you miss logging a period?`)).toBeVisible(),await f(n.getByText(`No period logged yet`)).toBeVisible(),await f(n.getByText(`Predictions are paused`)).toBeVisible(),await m.click(n.getAllByRole(`button`,{name:`Log a period`})[0]),await f(t.onLog).toHaveBeenCalled()}},x=[`Default`,`Variants`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/days to your period/)).toBeVisible();
    await expect(canvas.getByText(/Cycle day 8 of about/)).toBeVisible();
    // The line is named in words: one for the screen reader above it and one in the key under it.
    await expect(canvas.getAllByText("Next period")).toHaveLength(2);
    await expect(canvas.getByText("Last period")).toBeVisible();
    await expect(canvas.getByText("Today")).toBeVisible();
    // "Rough guess" says what it means when it is hovered, focused or tapped.
    const meter = canvas.getByRole("button", { name: "Forecast: Rough guess" });
    await userEvent.hover(meter);
    await expect(await within(document.body).findByRole("tooltip")).toHaveTextContent(
      /not much history yet/,
    );
    await userEvent.unhover(meter);
    await expect(within(document.body).queryByRole("tooltip")).toBeNull();
    await userEvent.click(canvas.getByText("Why this?"));
    await expect(canvas.getByText(/ranges are wide/)).toBeVisible();
  },
}`,...y.parameters?.docs?.source},description:{story:`Eight days into a cycle: how many days to the next period as one big number, the strip with the period, the fertile
days and today on it, and the few days the start could shift by. "Why this?" opens the reasons behind it.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: (args) => (
    <div className="flex flex-col gap-6">
      {SCENARIOS.map(({ label, forecast }) => (
        <ForecastOverview key={label} {...args} label={label} forecast={forecast} />
      ))}
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Did your period start around/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Yes, it started" }));
    await expect(args.onConfirmStart).toHaveBeenCalledWith("2026-12-03");
    await userEvent.click(canvas.getByRole("button", { name: "Not yet" }));
    await expect(args.onNotStarted).toHaveBeenCalledWith("2026-12-03");
    await expect(canvas.getByText("Period 6 days late")).toBeVisible();
    await expect(canvas.getByText("Did you miss logging a period?")).toBeVisible();
    await expect(canvas.getByText("No period logged yet")).toBeVisible();
    await expect(canvas.getByText("Predictions are paused")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: "Log a period" })[0]!);
    await expect(args.onLog).toHaveBeenCalled();
  },
}`,...b.parameters?.docs?.source},description:{story:`Every state the forecast can be in: nothing logged, a period that was due and not logged (it asks), a
period she says has not come, one that may have gone unlogged, and paused. None of the wording mentions
pregnancy, and the question buttons call back with the date.`,...b.parameters?.docs?.description}}}})))()}S();export{y as Default,b as Variants,x as __namedExportsOrder,v as default};