"""game.commands.institute.cmdset — the commands a character has in the institute.

Every institute room: the stock character commands, plus `watch` and `unwatch` (follow a character
into the scenarios it plays). A simulation room adds `scenarios` (browse the scenario library),
`play` (play from it) and `agent` (`agent play` runs the model on scenarios, through the backend). A lab adds
`lens` (list, show and build the lab capture's lenses, through the backend). The library adds
`sections`, `read` and `find` (its shelf, read through the backend)."""
from commands.default_cmdsets import CharacterCmdSet


class InstituteCharacterCmdSet(CharacterCmdSet):
    def at_cmdset_creation(self):
        super().at_cmdset_creation()
        from commands.watching import CmdUnwatch, CmdWatch
        self.add(CmdWatch())
        self.add(CmdUnwatch())


class LabCharacterCmdSet(InstituteCharacterCmdSet):
    def at_cmdset_creation(self):
        super().at_cmdset_creation()
        from commands.institute.commands import CmdLens
        self.add(CmdLens())


class LibraryCharacterCmdSet(InstituteCharacterCmdSet):
    def at_cmdset_creation(self):
        super().at_cmdset_creation()
        from commands.institute.commands import CmdFind, CmdRead, CmdSections
        self.add(CmdSections())
        self.add(CmdRead())
        self.add(CmdFind())


class SimulationCharacterCmdSet(InstituteCharacterCmdSet):
    def at_cmdset_creation(self):
        super().at_cmdset_creation()
        from commands.institute.commands import CmdAgent, CmdPlay, CmdScenarios
        self.add(CmdScenarios())
        self.add(CmdPlay())
        self.add(CmdAgent())
