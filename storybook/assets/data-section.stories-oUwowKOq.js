import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./data-section-DtACN0Rb.js";var o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,waitFor:u,within:d}=__STORYBOOK_MODULE_TEST__,f={title:`Settings/DataSection`,component:a,args:{signedIn:!1,onExport:c(),onExportCsv:c(),onCalendarFile:c(),onDelete:c(),today:`2026-12-10`,loggedDays:[{date:`2026-12-02`,flow:`heavy`}],loggedMoods:[],onImport:c(()=>({days:2,moods:0}))},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},p={play:async({canvasElement:e,args:t})=>{let n=d(e);await l.click(n.getByRole(`button`,{name:`Download my data`})),await s(t.onExport).toHaveBeenCalledTimes(1),await l.click(n.getByRole(`button`,{name:`Download as a spreadsheet`})),await s(t.onExportCsv).toHaveBeenCalledTimes(1),await l.click(n.getByRole(`button`,{name:`Add to my calendar`})),await s(t.onCalendarFile).toHaveBeenCalledTimes(1),await l.click(n.getByRole(`button`,{name:`Delete my data`}));let r=d(document.body);await u(()=>s(r.getByRole(`dialog`,{name:`Delete everything?`})).toBeVisible()),await s(t.onDelete).not.toHaveBeenCalled(),await l.click(r.getByRole(`button`,{name:`Keep my data`})),await u(()=>s(r.queryByRole(`dialog`)).toBeNull()),await s(t.onDelete).not.toHaveBeenCalled(),await l.click(n.getByRole(`button`,{name:`Delete my data`})),await l.click(await r.findByRole(`button`,{name:`Yes, delete everything`})),await s(t.onDelete).toHaveBeenCalledTimes(1)}},m={play:async({canvasElement:e,args:t})=>{let n=d(e);await l.click(n.getByRole(`button`,{name:`Import from a file or another app`}));let r=d(document.body),i=(await r.findByRole(`dialog`,{name:`Import your days`})).querySelector(`input[type=file]`);if(!(i instanceof HTMLInputElement))throw Error(`no file input`);await l.upload(i,new File([`hello`],`notes.txt`,{type:`text/plain`})),await s(await r.findByRole(`alert`)).toHaveTextContent(`No period days were found`);let a=new File([`date,flow
2026-12-01,light
2026-12-02,heavy
2026-12-03,medium
`],`days.csv`,{type:`text/csv`});await l.upload(i,a),await s(await r.findByText(/New days: 2/)).toBeVisible(),await l.click(r.getByRole(`button`,{name:`Add to my calendar`})),await s(t.onImport).toHaveBeenCalledWith([{date:`2026-12-01`,flow:`light`},{date:`2026-12-03`,flow:`medium`}],[]),await s(await r.findByRole(`status`)).toHaveTextContent(`2 days were added`)}},h=[`Default`,`Variants`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Download my data" }));
    await expect(args.onExport).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Download as a spreadsheet" }));
    await expect(args.onExportCsv).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Add to my calendar" }));
    await expect(args.onCalendarFile).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole("button", { name: "Delete my data" }));
    const sheet = within(document.body);
    await waitFor(() =>
      expect(sheet.getByRole("dialog", { name: "Delete everything?" })).toBeVisible(),
    );
    await expect(args.onDelete).not.toHaveBeenCalled();
    await userEvent.click(sheet.getByRole("button", { name: "Keep my data" }));
    await waitFor(() => expect(sheet.queryByRole("dialog")).toBeNull());
    await expect(args.onDelete).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Delete my data" }));
    await userEvent.click(await sheet.findByRole("button", { name: "Yes, delete everything" }));
    await expect(args.onDelete).toHaveBeenCalledTimes(1);
  },
}`,...p.parameters?.docs?.source},description:{story:`Download is one press. Delete asks first, and "Keep my data" leaves everything alone.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Import from a file or another app" }),
    );
    const sheet = within(document.body);
    const dialog = await sheet.findByRole("dialog", { name: "Import your days" });
    const input = dialog.querySelector("input[type=file]");
    if (!(input instanceof HTMLInputElement)) throw new Error("no file input");

    await userEvent.upload(input, new File(["hello"], "notes.txt", { type: "text/plain" }));
    await expect(await sheet.findByRole("alert")).toHaveTextContent("No period days were found");

    const file = new File(
      ["date,flow\\n2026-12-01,light\\n2026-12-02,heavy\\n2026-12-03,medium\\n"],
      "days.csv",
      { type: "text/csv" },
    );
    await userEvent.upload(input, file);
    await expect(await sheet.findByText(/New days: 2/)).toBeVisible();
    await userEvent.click(sheet.getByRole("button", { name: "Add to my calendar" }));
    await expect(args.onImport).toHaveBeenCalledWith(
      [
        { date: "2026-12-01", flow: "light" },
        { date: "2026-12-03", flow: "medium" },
      ],
      [],
    );
    await expect(await sheet.findByRole("status")).toHaveTextContent("2 days were added");
  },
}`,...m.parameters?.docs?.source},description:{story:`Importing: choose a file, see what was found and how much is new, then add it. A day that is already logged stays as
it is, so the one on the 2nd is not counted.`,...m.parameters?.docs?.description}}}})))()}g();export{p as Default,m as Variants,h as __namedExportsOrder,f as default};