import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{i,r as a}from"./day-state-names-BAaBieIO.js";import{a as o,n as s,o as c,t as l}from"./month-grid-BruhEMC0.js";var u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),i(),c(),s(),u=r(),t(),{expect:d,fn:f,userEvent:p,within:m}=__STORYBOOK_MODULE_TEST__,h={"2026-12-01":`logged-period`,"2026-12-02":`logged-period`,"2026-12-03":`logged-period`,"2026-12-04":`logged-period`,"2026-12-05":`assumed-period`,"2026-12-12":`fertile-possible`,"2026-12-13":`fertile-likely`,"2026-12-14":`fertile-likely`,"2026-12-25":`less-likely-period`,"2026-12-26":`possible-period`,"2026-12-27":`likely-period`,"2026-12-28":`likely-period`,"2026-12-29":`possible-period`,"2026-12-30":`less-likely-period`},g={title:`Calendar/MonthGrid`,component:l,args:{year:2026,month:12,today:`2026-12-09`,firstDay:1,stateOf:e=>h[e]??`none`,hasEntry:e=>[`2026-12-01`,`2026-12-07`].includes(e),onSelect:f(),onStep:f()},argTypes:{firstDay:{control:{type:`range`,min:1,max:7,step:1}},month:{control:{type:`range`,min:1,max:12,step:1}}},decorators:[e=>(0,u.jsxs)(`main`,{className:`mx-auto max-w-md p-4`,children:[(0,u.jsx)(e,{}),(0,u.jsx)(`div`,{className:`mt-4`,children:(0,u.jsx)(o,{states:a})})]})]},_={play:async({canvasElement:e,args:t})=>{let n=m(e),r=n.getByRole(`button`,{name:/^Tuesday, December 1, 2026, Period, logged/});await d(r).toBeVisible(),await d(n.getByRole(`button`,{name:/December 5, 2026, Period, assumed, not logged/})).toBeVisible(),await d(n.getByRole(`button`,{name:/December 27, 2026, Period, likely/})).toBeVisible(),await d(n.getByRole(`button`,{name:/December 7, 2026, something logged/})).toBeVisible();let i=n.getByRole(`button`,{name:/Wednesday, December 9, 2026, today/});await d(i).toHaveAttribute(`tabindex`,`0`),await d(n.getAllByRole(`button`).filter(e=>e.tabIndex===0)).toHaveLength(1),i.focus(),await p.keyboard(`{ArrowRight}`),await d(n.getByRole(`button`,{name:/^Thursday, December 10/})).toHaveFocus(),await p.keyboard(`{ArrowDown}`),await d(n.getByRole(`button`,{name:/^Thursday, December 17/})).toHaveFocus(),await p.keyboard(`{Home}`),await d(n.getByRole(`button`,{name:/^Tuesday, December 1,/})).toHaveFocus(),await p.keyboard(`{ArrowLeft}`),await d(n.getByRole(`button`,{name:/^Tuesday, December 1,/})).toHaveFocus(),await p.keyboard(`{End}`),await d(n.getByRole(`button`,{name:/^Thursday, December 31/})).toHaveFocus(),await p.keyboard(`{PageDown}`),await d(t.onStep).toHaveBeenCalledWith(1),await p.click(n.getByRole(`button`,{name:/^Saturday, December 12/})),await d(t.onSelect).toHaveBeenCalledWith(`2026-12-12`)}},v=[`Default`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const logged = canvas.getByRole("button", {
      name: /^Tuesday, December 1, 2026, Period, logged/,
    });
    await expect(logged).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /December 5, 2026, Period, assumed, not logged/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /December 27, 2026, Period, likely/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /December 7, 2026, something logged/ }),
    ).toBeVisible();
    const today = canvas.getByRole("button", { name: /Wednesday, December 9, 2026, today/ });
    await expect(today).toHaveAttribute("tabindex", "0");
    await expect(canvas.getAllByRole("button").filter((b) => b.tabIndex === 0)).toHaveLength(1);

    today.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: /^Thursday, December 10/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: /^Thursday, December 17/ })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByRole("button", { name: /^Tuesday, December 1,/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("button", { name: /^Tuesday, December 1,/ })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("button", { name: /^Thursday, December 31/ })).toHaveFocus();
    await userEvent.keyboard("{PageDown}");
    await expect(args.onStep).toHaveBeenCalledWith(1);

    await userEvent.click(canvas.getByRole("button", { name: /^Saturday, December 12/ }));
    await expect(args.onSelect).toHaveBeenCalledWith("2026-12-12");
  },
}`,..._.parameters?.docs?.source},description:{story:`Every state has its own pattern and its own words. Tab goes to today and no further, because the grid is one
tab stop. Arrow keys move by a day or a week and stop at the ends of the month, Home and End jump to the
first and last day, and Page up and Page down ask for another month. Enter or a tap picks the day.`,..._.parameters?.docs?.description}}}})))()}y();export{_ as Default,v as __namedExportsOrder,g as default};