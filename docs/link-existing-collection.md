# Link an Existing Collection
Transaction Manager | Enhancement | Nov 2026 | Designs: New Collection and Link a Collection dialogs

## Use case
As a TM user, I want to link a LiquidSpace Collection I already have to a Requirement, so that my existing work is used instead of the agent building a new collection.

## Capabilities
- From **New Collection**, the user chooses **Link an Existing Collection** instead of **Create Collection**.
- The user pastes the Collection's LiquidSpace link and chooses **Link Collection**. **Back** returns to New Collection; **Cancel** closes without changes.
- The linked Collection supersedes the agent: no agent-created collection is made for this Requirement.
- The linked Collection is associated with the Requirement and behaves like any other: its space count shows in the Requirements table, and View Collection, Assess, Add Space and Update Collection work on it.
- Linking does not change the Collection's contents.
- A link that isn't a LiquidSpace Collection is rejected with a clear message, and nothing is linked.
- The link is recorded on the Requirement's Timeline.

## Done when
1. A user can link a Collection by pasting its LiquidSpace link, from any Requirement that offers Create Collection.
2. After linking, the Requirement shows that Collection, and no agent-created collection exists for it.
3. The linked Collection's spaces are unchanged.
4. An invalid link shows a message and links nothing.
