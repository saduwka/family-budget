migrate((app) => {
  const find = (n) => { try { return app.findCollectionByNameOrId(n) } catch (e) { return null } }
  const fam = '@request.auth.family != "" && family = @request.auth.family'
  const famNew = '@request.auth.family != "" && @request.body.family = @request.auth.family'
  const famUpd = 'family = @request.auth.family && @request.body.family = @request.auth.family'

  let families = find("families")
  if (!families) {
    families = new Collection({ type: "base", name: "families", fields: [{ name: "name", type: "text" }] })
    app.save(families)
    families = app.findCollectionByNameOrId("families")
  }

  const users = app.findCollectionByNameOrId("users")
  if (!users.fields.getByName("family")) {
    users.fields.add(new RelationField({ name: "family", collectionId: families.id, maxSelect: 1 }))
  }
  users.listRule = 'id = @request.auth.id || (family != "" && family = @request.auth.family)'
  users.viewRule = users.listRule
  users.createRule = ""
  users.updateRule = "id = @request.auth.id"
  users.deleteRule = "id = @request.auth.id"
  app.save(users)

  families.listRule = "@request.auth.family = id"
  families.viewRule = '@request.auth.id != ""'
  families.createRule = '@request.auth.id != ""'
  families.updateRule = "@request.auth.family = id"
  families.deleteRule = null
  app.save(families)

  const rules = { listRule: fam, viewRule: fam, createRule: famNew, updateRule: famUpd, deleteRule: "family = @request.auth.family" }
  const rel = (name, id) => ({ name: name, type: "relation", collectionId: id, maxSelect: 1 })

  if (!find("transactions")) {
    app.save(new Collection(Object.assign({
      type: "base", name: "transactions",
      fields: [
        { name: "type", type: "text" }, { name: "category", type: "text" },
        { name: "account", type: "text" }, { name: "to", type: "text" },
        { name: "date", type: "text" }, { name: "note", type: "text" },
        { name: "amount", type: "number" },
        rel("user", users.id), rel("family", families.id),
      ],
    }, rules)))
  }
  if (!find("settings")) {
    app.save(new Collection(Object.assign({
      type: "base", name: "settings",
      fields: [rel("family", families.id), { name: "data", type: "json" }],
    }, rules)))
  }
}, (app) => {})
