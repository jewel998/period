import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./shared-calendar-D7ZejUS3.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,userEvent:c,within:l}=__STORYBOOK_MODULE_TEST__,u=(e,t)=>({start:e,end:t}),d={title:`People/SharedCalendar`,component:a,args:{today:`2026-12-10`,firstDay:1,views:{"period-window":{v:1,cycles:[{likely:u(`2026-12-20`,`2026-12-24`),possible:u(`2026-12-18`,`2026-12-26`)},{likely:u(`2027-01-17`,`2027-01-21`),possible:u(`2027-01-13`,`2027-01-25`)}],irregular:!1},"fertility-window":{v:1,windows:[{ovulation:u(`2026-12-31`,`2027-01-02`),fertile:u(`2026-12-28`,`2027-01-01`)}],suppressed:!1}}},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e})=>{let t=l(e);await s(t.getByRole(`heading`,{name:`December 2026`})).toBeVisible(),await s(t.getByRole(`button`,{name:/^Sunday, December 20, 2026, Period, likely/})).toBeVisible(),await s(t.getByRole(`button`,{name:`Previous month`})).toBeDisabled(),await c.click(t.getByRole(`button`,{name:/^Monday, December 21, 2026/})),await s(t.getByRole(`status`)).toHaveTextContent(`Period, likely`),await c.click(t.getByRole(`button`,{name:`Next month`})),await c.click(t.getByRole(`button`,{name:`Next month`})),await s(t.getByRole(`heading`,{name:`January 2027`})).toBeVisible(),await s(t.getByRole(`button`,{name:`Next month`})).toBeDisabled(),await s(t.getByText(`These dates are estimates and can move.`)).toBeVisible()}},p={args:{views:{"period-window":{v:1,cycles:[{likely:u(`2026-12-20`,`2026-12-24`),possible:u(`2026-12-18`,`2026-12-26`)},{likely:u(`not a date`,`2027-01-21`),possible:u(`2027-01-13`,`2027-01-25`)}],irregular:!0},"fertility-window":{v:1,windows:[],suppressed:!0}}},play:async({canvasElement:e})=>{let t=l(e);await s(t.queryByText(/Fertile, likely/)).toBeNull(),await s(t.getByText(/wide guesses/)).toBeVisible(),await s(t.getByText(/vary too much to say when their fertile days are/)).toBeVisible(),await s(t.getByRole(`button`,{name:`Next month`})).toBeDisabled()}},m=[`Default`,`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "December 2026" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /^Sunday, December 20, 2026, Period, likely/ }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Previous month" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: /^Monday, December 21, 2026/ }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Period, likely");

    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("heading", { name: "January 2027" })).toBeVisible();
    // Nothing was shared past January, so the calendar stops there.
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeDisabled();
    await expect(canvas.getByText("These dates are estimates and can move.")).toBeVisible();
  },
}`,...f.parameters?.docs?.source},description:{story:`Someone's calendar as they shared it: likely period days, the days around them, and fertile days if they gave those.
It starts at this month and goes as far as what was shared. Tapping a day reads its state in words. The dates are not
listed again beside it. Nothing here is something they logged.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    views: {
      "period-window": {
        v: 1,
        cycles: [
          { likely: win("2026-12-20", "2026-12-24"), possible: win("2026-12-18", "2026-12-26") },
          { likely: win("not a date", "2027-01-21"), possible: win("2027-01-13", "2027-01-25") },
        ],
        irregular: true,
      },
      "fertility-window": { v: 1, windows: [], suppressed: true },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText(/Fertile, likely/)).toBeNull();
    await expect(canvas.getByText(/wide guesses/)).toBeVisible();
    await expect(
      canvas.getByText(/vary too much to say when their fertile days are/),
    ).toBeVisible();
    // The second period had dates that are not dates, so it is not drawn and the calendar stops in December.
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeDisabled();
  },
}`,...p.parameters?.docs?.source},description:{story:`Without the fertile days only the periods are drawn, and a view that is not dates is never drawn.`,...p.parameters?.docs?.description}}}})))()}h();export{f as Default,p as Variants,m as __namedExportsOrder,d as default};