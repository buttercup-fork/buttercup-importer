const path = require("path");
const KeePass2XMLImporter = require("../../../source/importers/KeePass2XMLImporter.js");
const { Entry, Group, Vault } = require("buttercup");

const EXAMPLE_VAULT = path.resolve(__dirname, "../../resources/test.kdbx.xml");

describe("KeePass2XMLImporter", function () {
    beforeEach(function () {
        return KeePass2XMLImporter.loadFromFile(EXAMPLE_VAULT)
            .then((importer) => importer.export())
            .then((vault) => {
                this.vault = vault;
            });
    });

    it("creates a vault instance", function () {
        expect(this.vault).to.be.an.instanceOf(Vault);
    });

    it("exports expected groups", function () {
        const group = this.vault.findGroupsByTitle("Buttercup")[0];
        expect(group).to.be.an.instanceOf(Group);
    });

    it("exports expected child groups", function () {
        const group = this.vault.findGroupsByTitle("Recycle Bin")[0];
        expect(group).to.be.an.instanceOf(Group);
    });

    it("exports expected entries", function () {
        const entry = this.vault.findEntriesByProperty(
            "title",
            "Buttercup test",
        )[0];
        expect(entry).to.be.an.instanceOf(Entry);
    });

    it("exports expected properties", function () {
        const entry = this.vault.findEntriesByProperty(
            "title",
            "Buttercup test",
        )[0];
        expect(entry.getProperty("Notes")).to.equal(
            "Hello. My name is Inigo Montoya. You killed my father. Prepare to die.",
        );
        expect(entry.getProperty("password")).to.equal("test password");
    });

    it("exports URLs (#31)", function () {
        const entry = this.vault.findEntriesByProperty(
            "title",
            "Buttercup test",
        )[0];
        expect(entry.getProperty("URL")).to.equal("perrymitchell.net");
        expect(entry.getURLs("general")).to.deep.equal(["perrymitchell.net"]);
    });

    describe("empty protected values (B-871)", function () {
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<KeePassFile><Root><Group><Name>Root</Name>
  <Group><Name>Imported</Name>
    <Entry>
      <String><Key>Title</Key><Value>Empty secrets</Value></String>
      <String><Key>Password</Key><Value ProtectInMemory="True" /></String>
      <String><Key>PIN</Key><Value ProtectInMemory="True"></Value></String>
      <String><Key>Notes</Key><Value /></String>
    </Entry>
    <Entry>
      <String><Key>Title</Key><Value>Filled secret</Value></String>
      <String><Key>Password</Key><Value ProtectInMemory="True">s3cret</Value></String>
    </Entry>
  </Group>
</Group></Root></KeePassFile>`;

        beforeEach(function () {
            return new KeePass2XMLImporter(xml).export().then((vault) => {
                this.emptyVault = vault;
            });
        });

        it("imports an empty protected password as an empty value", function () {
            const entry = this.emptyVault.findEntriesByProperty(
                "title",
                "Empty secrets",
            )[0];
            expect(entry.getProperty("password")).to.equal("");
        });

        it("imports an empty protected custom field as an empty value", function () {
            const entry = this.emptyVault.findEntriesByProperty(
                "title",
                "Empty secrets",
            )[0];
            expect(entry.getProperty("PIN")).to.equal("");
            expect(entry.getProperty("Notes")).to.equal("");
        });

        it("still imports a protected value that has text", function () {
            const entry = this.emptyVault.findEntriesByProperty(
                "title",
                "Filled secret",
            )[0];
            expect(entry.getProperty("password")).to.equal("s3cret");
        });
    });
});
