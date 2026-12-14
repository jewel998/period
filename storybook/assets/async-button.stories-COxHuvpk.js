import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./async-button-CbGXGasC.js";var o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,waitFor:u,within:d}=__STORYBOOK_MODULE_TEST__,f={title:`Components/AsyncButton`,component:a,args:{children:`Save`,onPress:c(()=>new Promise(e=>setTimeout(e,300)))},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},p={play:async({canvasElement:e,args:t})=>{let n=d(e).getByRole(`button`,{name:`Save`});await document.fonts.ready;let r=n.getBoundingClientRect().width;await l.click(n),n.click(),await s(t.onPress).toHaveBeenCalledTimes(1),await s(n).toHaveAttribute(`data-loading`),await s(n).toBeDisabled(),await s(n.getBoundingClientRect().width).toBe(r),await u(()=>s(n).not.toHaveAttribute(`data-loading`))}},m={args:{onPress:c()},play:async({canvasElement:e,args:t})=>{let n=d(e).getByRole(`button`,{name:`Save`});await l.click(n),await s(t.onPress).toHaveBeenCalledTimes(1),await s(n).not.toHaveAttribute(`data-loading`)}},h=[`Default`,`Variants`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });
    // The web font starts loading once the button is drawn, and the text is a little wider when it arrives. The width is
    // measured after that, or the two measures would differ for a reason that has nothing to do with the button.
    await document.fonts.ready;
    const before = button.getBoundingClientRect().width;
    await userEvent.click(button);
    // A second press while it runs does nothing, even one made by the page itself.
    button.click();
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(button).toHaveAttribute("data-loading");
    // A loading button is disabled too.
    await expect(button).toBeDisabled();
    await expect(button.getBoundingClientRect().width).toBe(before);
    await waitFor(() => expect(button).not.toHaveAttribute("data-loading"));
  },
}`,...p.parameters?.docs?.source},description:{story:`While the action runs the button shows a spinner, is disabled, and keeps its size.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: { onPress: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Save" });
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(button).not.toHaveAttribute("data-loading");
  },
}`,...m.parameters?.docs?.source},description:{story:`An action that is not a promise runs at once, with no spinner.`,...m.parameters?.docs?.description}}}})))()}g();export{p as Default,m as Variants,h as __namedExportsOrder,f as default};