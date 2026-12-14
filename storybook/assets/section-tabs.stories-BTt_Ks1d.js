import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./section-tabs-DRUX1O4i.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),i(),o=r(),t(),{expect:s,userEvent:c,within:l}=__STORYBOOK_MODULE_TEST__,u={title:`UI/SectionTabs`,component:a,args:{label:`Example sections`,tabs:[{id:`you`,label:`You`,content:(0,o.jsx)(`p`,{children:`About you.`})},{id:`cycle`,label:`Cycle`,content:(0,o.jsx)(`p`,{children:`About your cycle.`})},{id:`look`,label:`Look`,content:(0,o.jsx)(`p`,{children:`How it looks.`})},{id:`data`,label:`Data`,content:(0,o.jsx)(`p`,{children:`Your data.`})}]},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},d={play:async({canvasElement:e})=>{let t=l(e);await s(t.getByText(`About you.`)).toBeVisible(),await s(t.queryByText(`About your cycle.`)).toBeNull(),t.getByRole(`tab`,{name:`You`}).focus(),await c.keyboard(`{ArrowRight}`),await s(t.getByRole(`tab`,{name:`Cycle`})).toHaveAttribute(`aria-selected`,`true`),await s(t.getByText(`About your cycle.`)).toBeVisible(),await s(t.queryByText(`About you.`)).toBeNull(),await c.click(t.getByRole(`tab`,{name:`Data`})),await s(t.getByText(`Your data.`)).toBeVisible()}},f=[`Default`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("About you.")).toBeVisible();
    await expect(canvas.queryByText("About your cycle.")).toBeNull();

    canvas.getByRole("tab", { name: "You" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Cycle" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(canvas.getByText("About your cycle.")).toBeVisible();
    await expect(canvas.queryByText("About you.")).toBeNull();

    await userEvent.click(canvas.getByRole("tab", { name: "Data" }));
    await expect(canvas.getByText("Your data.")).toBeVisible();
  },
}`,...d.parameters?.docs?.source},description:{story:`One part at a time. Arrow keys move between the tabs, and only the open part is in the page.`,...d.parameters?.docs?.description}}}})))()}p();export{d as Default,f as __namedExportsOrder,u as default};