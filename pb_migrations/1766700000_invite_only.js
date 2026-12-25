migrate((app) => {
  const users = app.findCollectionByNameOrId("users")
  users.createRule = '@request.body.family != "" && @collection.families.id ?= @request.body.family'
  app.save(users)
}, (app) => {
  const users = app.findCollectionByNameOrId("users")
  users.createRule = ""
  app.save(users)
})
