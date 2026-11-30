import { test, expect } from "@playwright/test"

const baseUrl = "https://pokeapi.co/api/v2/"

test("get favorite pokemon and verify type", async ({ request }) => {
  let favoritePokemon;
  let pokemonFormURL;

  await test.step("get favorite pokemon", async () => {
    const response = await request.get(`${baseUrl}pokemon?limit=50&offset=0`)
    // toBeOK() is async, so it needs await
    await expect(response).toBeOK()

    const data = await response.json()
    favoritePokemon = data.results.find(pokemon => pokemon.name === "pikachu")
    // Fail with a clear message if pikachu isn't in this page of results
    expect(favoritePokemon, "pikachu should be in the first 50 results").toBeDefined()
  })

  await test.step("get pokemon form", async () => {
    const response = await request.get(`${favoritePokemon.url}`)
    await expect(response).toBeOK()

    const pokemon = await response.json()
    // forms is an array
    pokemonFormURL = pokemon.forms[0].url
  })

  await test.step("verify pokemon type", async () => {
    const response = await request.get(`${pokemonFormURL}`)
    await expect(response).toBeOK()

    const pokemonForm = await response.json()
    // type is an object ({ name, url }); compare its name
    const pokemonType = pokemonForm.types[0].type.name
    expect(pokemonType).toBe("electric")
  })
})
