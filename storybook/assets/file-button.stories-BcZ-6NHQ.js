import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./file-button-DrOJXjXm.js";var o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`Components/FileButton`,component:a,args:{children:`Choose a file`,accept:[`.csv`,`.json`],onSelect:c()},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e,args:t})=>{let n=u(e);await s(n.getByRole(`button`,{name:`Choose a file`})).toBeVisible();let r=e.querySelector(`input[type=file]`);if(!(r instanceof HTMLInputElement))throw Error(`no file input`);await s(r).toHaveAttribute(`accept`,`.csv,.json`);let i=new File([`date
2026-12-01
`],`days.csv`,{type:`text/csv`});await l.upload(r,i),await s(t.onSelect).toHaveBeenCalledWith(i)}},p=[`Default`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Choose a file" })).toBeVisible();
    const input = canvasElement.querySelector("input[type=file]");
    if (!(input instanceof HTMLInputElement)) throw new Error("no file input");
    await expect(input).toHaveAttribute("accept", ".csv,.json");
    const file = new File(["date\\n2026-12-01\\n"], "days.csv", { type: "text/csv" });
    await userEvent.upload(input, file);
    await expect(args.onSelect).toHaveBeenCalledWith(file);
  },
}`,...f.parameters?.docs?.source},description:{story:"It is a button, and the file she picks comes back to `onSelect`.",...f.parameters?.docs?.description}}}})))()}m();export{f as Default,p as __namedExportsOrder,d as default};